const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// Remove this in production or secure it
app.get('/api/setup', async (req, res) => {
    try {
        const fs = require('fs');
        const path = require('path');
        const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
        const queries = schema.split(';').filter(q => q.trim());

        for (const query of queries) {
            await db.query(query);
        }
        res.send('Database setup complete.');
    } catch (e) {
        res.status(500).send(e.message);
    }
});

// --- Auth Routes ---
app.post('/api/auth/register', async (req, res) => {
    const { email, password, name, role } = req.body;
    try {
        const uid = 'user_' + Date.now();
        await db.query('INSERT INTO users (uid, name, email, password, role) VALUES (?, ?, ?, ?, ?)', [uid, name, email, password, role]);
        res.json({ success: true, user: { uid, name, email, role } });
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') return res.json({ success: false, error: 'Email already exists' });
        res.json({ success: false, error: e.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length === 0) return res.json({ success: false, error: 'User not found' });

        const user = rows[0];
        if (user.password !== password) return res.json({ success: false, error: 'Invalid password' });

        res.json({ success: true, user: { uid: user.uid, name: user.name, email: user.email, role: user.role } });
    } catch (e) {
        res.json({ success: false, error: e.message });
    }
});

// --- PG Routes ---
app.get('/api/pgs', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM pgs');
        const rows = result[0];
        res.json(rows);
    } catch (e) { res.status(500).send(e.message); }
});

app.get('/api/pgs/:id', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM pgs WHERE id = ?', [req.params.id]);
        const rows = result[0];
        res.json(rows[0]);
    } catch (e) { res.status(500).send(e.message); }
});

app.post('/api/pgs', async (req, res) => {
    const pg = req.body;
    const id = 'pg_' + Date.now();
    try {
        await db.query('INSERT INTO pgs (id, name, area, address, rent, gender_allowed, flood_zone, owner_id, facilities, distances) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [id, pg.name, pg.area, pg.address, pg.rent, pg.genderAllowed, pg.floodZone, pg.ownerId, JSON.stringify(pg.facilities), JSON.stringify(pg.distances)]);
        res.json({ id });
    } catch (e) { res.status(500).send(e.message); }
});

app.put('/api/pgs/:id', async (req, res) => {
    const { id } = req.params;
    const data = req.body;
    // Dynamic query builder
    const fields = Object.keys(data).map(k => {
        // Map frontend camelCase to snake_case if needed, or assume consistent naming
        // For simplicity in this demo, we assume keys match or we handle specific ones
        if (k === 'floodZone') return 'flood_zone = ?';
        if (k === 'genderAllowed') return 'gender_allowed = ?';
        if (k === 'ownerId') return 'owner_id = ?';
        if (k === 'averageRating') return 'average_rating = ?';
        if (k === 'reviewCount') return 'review_count = ?';
        return `${k} = ?`;
    }).join(', ');
    const values = [...Object.values(data), id];

    try {
        await db.query(`UPDATE pgs SET ${fields} WHERE id = ?`, values);
        res.json({ success: true });
    } catch (e) { res.status(500).send(e.message); }
});

app.delete('/api/pgs/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM pgs WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (e) { res.status(500).send(e.message); }
});

// --- Booking Routes ---
app.post('/api/bookings', async (req, res) => {
    const b = req.body;
    try {
        await db.query('INSERT INTO bookings (pg_id, student_id, owner_id, status) VALUES (?, ?, ?, ?)', [b.pgId, b.studentId, b.ownerId, 'pending']);
        res.json({ success: true });
    } catch (e) { res.status(500).send(e.message); }
});

app.put('/api/bookings/:id', async (req, res) => {
    try {
        await db.query('UPDATE bookings SET status = ? WHERE id = ?', [req.body.status, req.params.id]);
        res.json({ success: true });
    } catch (e) { res.status(500).send(e.message); }
});

app.get('/api/bookings/student/:id', async (req, res) => {
    try {
        const result = await db.query(`
            SELECT b.*, p.name as pgName, p.area 
            FROM bookings b 
            JOIN pgs p ON b.pg_id = p.id 
            WHERE b.student_id = ?`, [req.params.id]);
        res.json(result[0]);
    } catch (e) { res.status(500).send(e.message); }
});

app.get('/api/bookings/owner/:id', async (req, res) => {
    try {
        const result = await db.query(`
            SELECT b.*, u.name as studentName 
            FROM bookings b 
            JOIN users u ON b.student_id = u.uid 
            WHERE b.owner_id = ?`, [req.params.id]);
        res.json(result[0]);
    } catch (e) { res.status(500).send(e.message); }
});

// --- Reviews & Alerts ---
app.post('/api/reviews', async (req, res) => {
    const r = req.body;
    try {
        await db.query('INSERT INTO reviews (pg_id, user_id, user_name, rating, comment) VALUES (?, ?, ?, ?, ?)',
            [r.pgId, r.userId, r.userName, r.rating, r.comment]);
        // Update PG stats would ideally be a trigger or separate call, but here:
        // Client will trigger recalc or we do it here. Simplified:
        res.json({ success: true });
    } catch (e) { res.status(500).send(e.message); }
});

app.get('/api/reviews/:pgId', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM reviews WHERE pg_id = ?', [req.params.pgId]);
        res.json(result[0]);
    } catch (e) { res.status(500).send(e.message); }
});

app.get('/api/alerts', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM alerts WHERE active = 1'); // SQLite booleans are 0/1
        res.json(result[0]);
    } catch (e) { res.status(500).send(e.message); }
});

app.post('/api/alerts', async (req, res) => {
    const a = req.body;
    try {
        await db.query('INSERT INTO alerts (area, type, message, active) VALUES (?, ?, ?, ?)', [a.area, a.type, a.message, true]);
        res.json({ success: true });
    } catch (e) { res.status(500).send(e.message); }
});

app.delete('/api/alerts/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM alerts WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (e) { res.status(500).send(e.message); }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
