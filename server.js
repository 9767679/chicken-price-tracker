const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// 讓 Express 可以讀取 JSON 格式的請求
app.use(express.json());

// 讓 Express 提供 public 資料夾裡的靜態檔案（HTML、CSS、JS）
app.use(express.static('public'));

// 建立資料庫連線
const db = new sqlite3.Database('./data.db', (err) => {
  if (err) {
    console.error('資料庫連線失敗:', err.message);
  } else {
    console.log('資料庫連線成功');
  }
});

// 建立資料表（如果不存在才建立）
db.run(`
  CREATE TABLE IF NOT EXISTS prices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    name TEXT NOT NULL,
    price REAL NOT NULL
  )
`);

// API：取得所有紀錄
app.get('/api/prices', (req, res) => {
  const keyword = req.query.keyword || '';
  const sql = `SELECT * FROM prices WHERE name LIKE ? ORDER BY date DESC`;
  db.all(sql, [`%${keyword}%`], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json(rows);
    }
  });
});

// API：新增一筆紀錄
app.post('/api/prices', (req, res) => {
  const { date, name, price } = req.body;
  if (!date || !name || !price) {
    return res.status(400).json({ error: '請填寫所有欄位' });
  }
  const sql = `INSERT INTO prices (date, name, price) VALUES (?, ?, ?)`;
  db.run(sql, [date, name, price], function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ id: this.lastID, date, name, price });
    }
  });
});

// 啟動伺服器
app.listen(PORT, () => {
  console.log(`伺服器啟動中，請開啟 http://localhost:${PORT}`);
});