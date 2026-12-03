var express = require('express');
var logger = require('./middleware/logger');
var taskRoutes = require('./routes/tasks');
var projectRoutes = require('./routes/projects');

var app = express();

// Middleware
app.use(express.json());
app.use(logger);

// Route'lar
app.use('/tasks', taskRoutes);
app.use('/projects', projectRoutes);

// 404 — bulunamayan endpoint
app.use(function (req, res) {
  res.status(404).json({ durum: 'hata', mesaj: 'Endpoint bulunamadı: ' + req.method + ' ' + req.url });
});

// Global hata yakalayıcı
app.use(function (err, req, res, next) {
  console.error('Hata:', err.message);
  res.status(500).json({ durum: 'hata', mesaj: 'Sunucu hatası' });
});

module.exports = app;
