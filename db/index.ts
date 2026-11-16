import { neonConfig, Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
import * as schema from "./schema";

// The WebSocket (Pool) driver is used instead of neon-http because Better Auth
// runs some operations inside transactions, which neon-http does not support.
// Node 22+ has a global WebSocket; `ws` covers Node 20.
if (typeof WebSocket === "undefined") {
  neonConfig.webSocketConstructor = ws;
}

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  // Don't crash at import time: the public site falls back to default content
  // until the database is configured. Queries will fail until it is set.
  console.warn("[db] DATABASE_URL is not set. Add your Neon connection string to .env.local");
}

// Reuse one pool across hot reloads in development.
const globalForDb = globalThis as unknown as { __neonPool?: Pool };
const pool = globalForDb.__neonPool ?? new Pool({ connectionString });
if (process.env.NODE_ENV !== "production") globalForDb.__neonPool = pool;

export const db = drizzle({ client: pool, schema });
export { schema };
