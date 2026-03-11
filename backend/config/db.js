require("dotenv").config();
const { Pool } = require("pg");

let poolConfig;

// Support Cloud SQL Unix socket connection (Cloud Run) and TCP (local dev)
if (process.env.CLOUD_SQL_CONNECTION_NAME && process.env.NODE_ENV === "production") {
  poolConfig = {
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "cloudstorageapp",
    host: `/cloudsql/${process.env.CLOUD_SQL_CONNECTION_NAME}`,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  };
} else {
  poolConfig = {
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "cloudstorageapp",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432", 10),
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  };
}

const pool = new Pool(poolConfig);

pool.on("error", (err) => {
  console.error("Unexpected error on idle client:", err);
});

module.exports = pool;
