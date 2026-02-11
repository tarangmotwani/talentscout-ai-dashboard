import mysql from "mysql2";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}

// Create MySQL connection pool (SYNC)
const pool = mysql.createPool(process.env.DATABASE_URL);

// Initialize Drizzle
export const db = drizzle(pool, {
  schema,
  mode: "default",
});
