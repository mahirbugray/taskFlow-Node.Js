function logger(req, res, next) {
  var tarih = new Date().toLocaleString('tr-TR');
  console.log(`[${tarih}] ${req.method} ${req.url}`);
  next();
}

module.exports = logger;
