const express = require('express');
const path = require('path');
// choose database depending on environment
const bodyParser = require('body-parser');
const mysql = require('mysql2');

const app = express();

// configuration for MySQL
// provide DB_HOST, DB_USER, DB_PASS, DB_NAME as env vars (optional)
let db;

const mysqlConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'tu_usuario_mysql',
  password: process.env.DB_PASS || 'tu_password_mysql',
  database: process.env.DB_NAME || 'uoratoria_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

const setupSqlite = () => {
  const sqlite3 = require('sqlite3').verbose();
  const dbFile = path.join(__dirname, 'data.db');
  db = new sqlite3.Database(dbFile);
  const initStmt = `
CREATE TABLE IF NOT EXISTS registrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT,
  telefono TEXT,
  correo TEXT,
  tipo_cliente TEXT,
  deseo TEXT,
  dia TEXT,
  hora TEXT,
  mensaje TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
`;
  db.serialize(() => {
    db.run(initStmt);
  });
};

const initMySql = () => {
  db = mysql.createPool(mysqlConfig);
  const initStmt = `
  CREATE TABLE IF NOT EXISTS registrations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255),
    telefono VARCHAR(100),
    correo VARCHAR(255),
    tipo_cliente VARCHAR(100),
    deseo VARCHAR(50),
    dia VARCHAR(50),
    hora VARCHAR(50),
    mensaje TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;
  db.query(initStmt, err => {
    if (err) {
      console.error('MySQL init error', err);
      setupSqlite();
    }
  });
};

// Try MySQL first (preferred), fallback to SQLite locally.
initMySql();

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname))); // serve static files from root

// API endpoint to add registration
app.post('/api/register', (req, res) => {
  const {
    nombre,
    telefono,
    correo,
    tipo_cliente,
    deseo,
    dia,
    hora,
    mensaje
  } = req.body;

  const params = [nombre, telefono, correo, tipo_cliente, deseo, dia || null, hora || null, mensaje || null];
  const insert = 'INSERT INTO registrations (nombre, telefono, correo, tipo_cliente, deseo, dia, hora, mensaje) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';

  if (db.query) {
    // mysql pool
    db.query(insert, params, (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'database error' });
      }
      res.json({ success: true, id: result.insertId });
    });
  } else {
    // sqlite
    db.run(insert, params, function(err) {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'database error' });
      }
      res.json({ success: true, id: this.lastID });
    });
  }
});

// API endpoint to get all registrations
app.get('/api/registrations', (req, res) => {
  const query = 'SELECT * FROM registrations ORDER BY created_at DESC';
  if (db.query) {
    db.query(query, (err, rows) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'database error' });
      }
      res.json(rows);
    });
  } else {
    db.all(query, [], (err, rows) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'database error' });
      }
      res.json(rows);
    });
  }
});

// serve admin page
app.get('/admin.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
