-- SQLite Schema

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    uid TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT,
    role TEXT DEFAULT 'student',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- PGs Table
CREATE TABLE IF NOT EXISTS pgs (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    area TEXT NOT NULL,
    address TEXT,
    rent INTEGER,
    gender_allowed TEXT,
    flood_zone TEXT,
    verified INTEGER DEFAULT 0,
    availability INTEGER DEFAULT 1,
    owner_id TEXT,
    average_rating REAL DEFAULT 0,
    review_count INTEGER DEFAULT 0,
    facilities TEXT,
    distances TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(uid)
);

-- Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pg_id TEXT,
    student_id TEXT,
    owner_id TEXT,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pg_id) REFERENCES pgs(id),
    FOREIGN KEY (student_id) REFERENCES users(uid),
    FOREIGN KEY (owner_id) REFERENCES users(uid)
);

-- Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pg_id TEXT,
    user_id TEXT,
    user_name TEXT,
    rating INTEGER,
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pg_id) REFERENCES pgs(id),
    FOREIGN KEY (user_id) REFERENCES users(uid)
);

-- Alerts Table
CREATE TABLE IF NOT EXISTS alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    area TEXT,
    type TEXT,
    message TEXT,
    active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Initial Mock Data
INSERT OR IGNORE INTO users (uid, name, email, password, role) VALUES 
('user_admin', 'Admin User', 'admin@test.com', 'password', 'admin'),
('user_owner', 'Demo Owner', 'owner@test.com', 'password', 'owner'),
('user_student', 'Demo Student', 'student@test.com', 'password', 'student');
