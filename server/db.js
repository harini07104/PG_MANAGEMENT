const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to SQLite file (creates it if missing)
const dbPath = path.resolve(__dirname, 'pg_finder.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) console.error('SQLite connection error:', err.message);
    else console.log('Connected to SQLite database at', dbPath);
});

// Wrapper to use Promises/Async-Await (match MySQL interface mostly)
db.query = function (sql, params = []) {
    return new Promise((resolve, reject) => {
        // If it's a SELECT, use .all, otherwise .run
        const method = sql.trim().toUpperCase().startsWith('SELECT') ? 'all' : 'run';
        this[method](sql, params, function (err, rows) {
            if (err) return reject(err);
            // standardized return format
            if (method === 'run') {
                resolve({ insertId: this.lastID, changes: this.changes });
            } else {
                resolve([rows]); // Wrap in array to match mysql2 [rows, fields] signature
            }
        });
    });
};

// Enable FK constraints
db.run('PRAGMA foreign_keys = ON');

module.exports = db;
