export type DatabaseState = "connected" | "connecting" | "disconnecting" | "disconnected" | "unknown";

/** Payload of `GET /health`. */
export interface HealthStatus {
  status: "ok" | "degraded";
  /** Seconds the API process has been up. */
  uptime: number;
  timestamp: string;
  database: DatabaseState;
}
