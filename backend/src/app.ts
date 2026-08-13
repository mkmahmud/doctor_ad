import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Application } from 'express';

import { env } from './config/env';
import routes from './routes';
import { errorHandler } from './middleware/error.middleware';
import { notFoundHandler } from './middleware/notFound.middleware';

const app: Application = express();

// Behind a proxy (Render, Railway, Fly) this is what lets Express see the
// original protocol, so `secure` cookies are actually issued over HTTPS.
if (env.isProduction) {
  app.set('trust proxy', 1);
}

app.use(
  cors({
    // Cannot be "*": the client sends credentials, and browsers reject a
    // wildcard origin on credentialed requests.
    origin: env.clientUrl,
    credentials: true,
  }),
);

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(cookieParser());

app.use('/api', routes);

// Order matters: unmatched routes become a 404 ApiError, then everything
// funnels through the single error handler.
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
