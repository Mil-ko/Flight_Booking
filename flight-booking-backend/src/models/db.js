// src/models/db.js
const mysql = require('mysql2');
require('dotenv').config();

console.log('🔍 Database configuration:');
console.log('Host:', process.env.DB_HOST);
console.log('User:', process.env.DB_USER);
console.log('Database:', process.env.DB_NAME);

// Create connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Promisify for async/await
const promisePool = pool.promise();

// Test connection
async function testConnection() {
    try {
        const [result] = await promisePool.query('SELECT 1 + 1 AS solution');
        console.log('✅ Database connected successfully!');
        console.log('Test query result:', result[0].solution);
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
    }
}

// Run test
testConnection();

module.exports = promisePool;