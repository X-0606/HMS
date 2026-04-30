import pg from 'pg';

const { Pool } = pg;

// Debug: Log environment variables
console.log('DB Config:', {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD ? '***' : 'MISSING',
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME
});

// Use individual connection parameters for better password handling
const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10),
  database: process.env.DB_NAME
});

// Export a helper function to keep the rest of your app clean
export default {
  query: (text, params) => pool.query(text, params),
};