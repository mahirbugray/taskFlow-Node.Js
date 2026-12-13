var express = require('express');
var logger = require('./middleware/logger');
var notFound = require('./middleware/notFound');
var errorHandler = require('./middleware/errorHandler');
var taskRoutes = require('./routes/tasks');
var projectRoutes = require('./routes/projects');

var app = express();

// Middleware
app.use(express.json());
app.use(logger);

// Route'lar
app.use('/tasks', taskRoutes);
app.use('/projects', projectRoutes);

// 404 — hiçbir route eşleşmediyse
app.use(notFound);

// Global hata yakalayıcı — HER ZAMAN en sonda olmalı
app.use(errorHandler);

module.exports = app;
