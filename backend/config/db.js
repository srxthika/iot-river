const mysql = require("mysql2/promise");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
require("dotenv").config();

const useMySQL = process.env.DB_TYPE === "mysql";
let dbConnection = { pool: null, type: null };

async function initDB() {
    if (dbConnection.pool) return dbConnection;

    const useMySQL = process.env.DB_TYPE === "mysql";

    if (useMySQL) {
        try {
            const db = await mysql.createPool({
                host: process.env.DB_HOST || "localhost",
                user: process.env.DB_USER || "root",
                password: process.env.DB_PASSWORD || "",
                database: process.env.DB_NAME || "river_monitor",
                waitForConnections: true,
                connectionLimit: 10,
                queueLimit: 0
            });
            console.log("✅ MySQL Connected");

            const createTableQuery = `
                CREATE TABLE IF NOT EXISTS water_data (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    ph FLOAT NOT NULL,
                    turbidity FLOAT NOT NULL,
                    temperature FLOAT NOT NULL,
                    conductivity FLOAT,
                    tds FLOAT,
                    dissolved_oxygen FLOAT,
                    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `;
            await db.query(createTableQuery);
            dbConnection = { pool: db, type: "mysql" };
            return dbConnection;
        } catch (err) {
            console.error("❌ MySQL connection failed, falling back to SQLite:", err.message);
            dbConnection = await setupSQLite();
            return dbConnection;
        }
    } else {
        dbConnection = await setupSQLite();
        return dbConnection;
    }
}

function setupSQLite() {
    return new Promise((resolve, reject) => {
        const dbPath = path.resolve(__dirname, "..", "river_monitor.db");
        const sqliteDb = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error("❌ SQLite connection failed:", err.message);
                reject(err);
            } else {
                console.log("✅ SQLite Connected (Local fallback)");
                sqliteDb.run(`
                    CREATE TABLE IF NOT EXISTS water_data (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        ph REAL NOT NULL,
                        turbidity REAL NOT NULL,
                        temperature REAL NOT NULL,
                        conductivity REAL,
                        tds REAL,
                        dissolved_oxygen REAL,
                        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
                    )
                `, (err) => {
                    if (err) reject(err);
                    else resolve({ pool: sqliteDb, type: "sqlite" });
                });
            }
        });
    });
}

const getDB = async () => {
    if (!dbConnection.pool) {
        await initDB();
    }
    return dbConnection;
};

module.exports = { initDB, getDB };
