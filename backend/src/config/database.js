import pg from "pg";

const { Pool } = pg;

export const pool = new Pool({
  host: process.env.PGHOST, //PostgreSQL server address
  port: Number(process.env.PGPORT ?? 5432), //PostgreSQL listening port
  database: process.env.PGDATABASE, //PostgreSQL database name
  user: process.env.PGUSER, //	PostgreSQL role
  password: process.env.PGPASSWORD, //Database credentials

  max: 10, //Maximum connections in this pool
  idleTimeoutMillis: 30000, //How long unused connections can remain idle
  connectionTimeoutMillis: 5000 //Connection establishment or acquisition timeout
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error.message);
});
