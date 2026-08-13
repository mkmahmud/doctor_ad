#!/usr/bin/env bash
#
# One-time TLS bootstrap.
#
# Nginx refuses to start when a configured certificate file is missing, but
# Certbot's HTTP-01 challenge needs a running Nginx to answer on port 80 —
# a deadlock. This resolves it the standard way: drop in a throwaway
# self-signed certificate, start Nginx, get the real certificate over HTTP-01,
# then reload. Run it once, from the directory holding docker-compose.yml.
#
#   ./docker/init-letsencrypt.sh
#
set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
  echo "ERROR: .env not found. Copy .env.example to .env and fill it in first." >&2
  exit 1
fi

# Read individual keys instead of sourcing: a password containing a space, a
# `$` or a backtick would otherwise be mangled — or executed — by the shell.
read_env() {
  sed -n "s/^$1=//p" .env | tail -n 1 | tr -d '\r' \
    | sed -e 's/^"\(.*\)"$/\1/' -e "s/^'\(.*\)'$/\1/"
}

DOMAIN=$(read_env DOMAIN)
LETSENCRYPT_EMAIL=$(read_env LETSENCRYPT_EMAIL)
CERTBOT_STAGING=$(read_env CERTBOT_STAGING)

: "${DOMAIN:?DOMAIN must be set in .env}"
: "${LETSENCRYPT_EMAIL:?LETSENCRYPT_EMAIL must be set in .env}"

DOMAINS=(-d "${DOMAIN}" -d "www.${DOMAIN}")
RSA_KEY_SIZE=4096
LIVE_PATH="/etc/letsencrypt/live/${DOMAIN}"

# Set CERTBOT_STAGING=1 in .env while testing: Let's Encrypt allows only 5
# duplicate certificates per week, and a botched DNS setup burns through them
# fast. Staging certificates are untrusted by browsers but rate-limit-free.
STAGING_ARG=""
if [ "${CERTBOT_STAGING:-0}" = "1" ]; then
  STAGING_ARG="--staging"
  echo ">>> Using the Let's Encrypt STAGING environment (certificate will NOT be trusted)."
fi

compose() { docker compose "$@"; }

if compose run --rm --entrypoint sh certbot -c "test -f ${LIVE_PATH}/fullchain.pem" 2>/dev/null; then
  read -r -p ">>> A certificate for ${DOMAIN} already exists. Replace it? (y/N) " reply
  case "$reply" in
    [yY]) ;;
    *) echo "Nothing to do."; exit 0 ;;
  esac
fi

echo ">>> [1/5] Creating a temporary self-signed certificate for ${DOMAIN}"
# 2048 bits minimum: OpenSSL 3 (nginx 1.27) rejects a 1024-bit key outright
# with "ee key too small", and nginx would refuse to start.
compose run --rm --entrypoint sh certbot -c "\
  mkdir -p ${LIVE_PATH} && \
  openssl req -x509 -nodes -newkey rsa:2048 -days 1 \
    -keyout '${LIVE_PATH}/privkey.pem' \
    -out    '${LIVE_PATH}/fullchain.pem' \
    -subj '/CN=localhost'"

echo ">>> [2/5] Starting nginx"
compose up -d nginx

echo ">>> [3/5] Removing the temporary certificate"
compose run --rm --entrypoint sh certbot -c "rm -rf /etc/letsencrypt/live/${DOMAIN} \
  /etc/letsencrypt/archive/${DOMAIN} /etc/letsencrypt/renewal/${DOMAIN}.conf"

echo ">>> [4/5] Requesting the real certificate from Let's Encrypt"
# shellcheck disable=SC2086
compose run --rm --entrypoint certbot certbot certonly \
  --webroot -w /var/www/certbot \
  "${DOMAINS[@]}" \
  --email "${LETSENCRYPT_EMAIL}" \
  --rsa-key-size "${RSA_KEY_SIZE}" \
  --agree-tos --no-eff-email --non-interactive \
  ${STAGING_ARG}

echo ">>> [5/5] Reloading nginx"
compose exec nginx nginx -s reload

echo
echo ">>> Done. https://${DOMAIN} should now serve a trusted certificate."
echo ">>> Renewal runs automatically in the 'certbot' container every 12h."
