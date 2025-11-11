// Import dependensi
const express = require('express');
const path = require('path');
const crypto = require('crypto');
const mysql = require('mysql2');

const app = express();
const port = 3000;

// Middleware agar bisa membaca JSON
app.use(express.json());

// Middleware untuk melayani file statis di folder public
app.use(express.static(path.join(__dirname, 'public')));

// === Konfigurasi koneksi ke database MySQL ===
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',         // ubah sesuai user MySQL kamu
  password: 'Ar-ray04',         // ubah jika MySQL kamu punya password
  database: 'api_key',  // nama database
  port: 3309            // port MySQL kamu
});

// Tes koneksi ke MySQL
db.connect((err) => {
  if (err) {
    console.error('❌ Gagal terhubung ke database:', err);
  } else {
    console.log('✅ Terhubung ke database MySQL (api_key)');
  }
});

// === Endpoint utama ===
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// === Endpoint untuk generate dan simpan API Key ===
app.post('/generate-api-key', (req, res) => {
  // Generate API key acak menggunakan crypto
  const apiKey = crypto.randomBytes(24).toString('base64url');

  // Simpan ke database
  const sql = 'INSERT INTO api_keys (api_key) VALUES (?)';
  db.query(sql, [apiKey], (err, result) => {
    if (err) {
      console.error('❌ Gagal menyimpan ke database:', err);
      return res.status(500).json({
        success: false,
        message: 'Gagal menyimpan ke database'
      });
    }

    console.log(`✅ API Key baru disimpan (ID: ${result.insertId})`);

    res.json({
      success: true,
      id: result.insertId,
      apiKey: apiKey
    });
  });
});

// Jalankan server
app.listen(port, () => {
  console.log(`🚀 Server berjalan di http://localhost:${port}`);
});
