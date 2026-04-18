const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();
const app = express();

app.use(cors({
    origin: ["http://localhost:5173", "https://tuzamurane-web.onrender.com"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}));
app.use(express.json());

// Database Connection
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 10002, // Updated to match your Aiven screenshot port
    ssl: { rejectUnauthorized: false }  
});

// ==========================================
// NEW: ROOT ROUTE (Fixes the 404/Cannot GET error)
// ==========================================
app.get('/', (req, res) => {
    res.send("TUZAMURANE API is running successfully! Access your data at /api/members");
});

// ==========================================
// AUTHENTICATION ENDPOINTS (Staff Login)
// ==========================================

app.post('/api/register', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: "Username and password required" });

    const query = "INSERT INTO users (username, password) VALUES (?, ?)";
    db.query(query, [username, password], (err) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: "Username already exists" });
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ message: "Staff user registered successfully" });
    });
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const query = "SELECT * FROM users WHERE username = ? AND password = ?";
    
    db.query(query, [username, password], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length > 0) {
            res.json({ message: "Login successful", user: { id: results[0].id, username: results[0].username } });
        } else {
            res.status(401).json({ error: "Invalid username or password" });
        }
    });
});

// ==========================================
// MEMBER MANAGEMENT ENDPOINTS
// ==========================================

app.post('/api/members', (req, res) => {
    const { full_name, email, phone } = req.body;
    if (!full_name || !email || !phone) return res.status(400).json({ error: "All fields are required" });
    
    const query = "INSERT INTO members (full_name, email, phone) VALUES (?, ?, ?)";
    db.query(query, [full_name, email, phone], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: result.insertId, ...req.body });
    });
});

app.get('/api/members', (req, res) => {
    db.query("SELECT * FROM members", (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.get('/api/members/:id', (req, res) => {
    db.query("SELECT * FROM members WHERE id = ?", [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(result[0]);
    });
});

app.put('/api/members/:id', (req, res) => {
    const { full_name, email, phone, status } = req.body;
    const query = "UPDATE members SET full_name=?, email=?, phone=?, status=? WHERE id=?";
    db.query(query, [full_name, email, phone, status, req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Member updated successfully" });
    });
});

app.delete('/api/members/:id', (req, res) => {
    db.query("DELETE FROM members WHERE id = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Member deleted" });
    });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});