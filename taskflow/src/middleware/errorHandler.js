// 4 parametreli fonksiyon = Express global hata middleware'i
function errorHandler(err, req, res, next) {
  console.error('\x1b[31m[HATA]\x1b[0m', req.method, req.url, '—', err.message);

  var statusKod = err.statusCode || 500;
  res.status(statusKod).json({
    durum: 'hata',
    mesaj: err.message || 'Sunucu tarafında beklenmedik bir hata oluştu',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
}

module.exports = errorHandler;
