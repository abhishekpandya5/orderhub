import { pool } from "../src/config/database.js";

async function testDatabase() {
  try {
    const result = await pool.query(`
      SELECT
        current_database() AS database,
        current_user AS username,
        current_schema() AS schema,
        NOW() AS server_time
    `);

    console.log("Database connected successfully");

    console.log(result);
  } catch (error) {
    console.error("Database connection failed:", error.message);

    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

testDatabase();
