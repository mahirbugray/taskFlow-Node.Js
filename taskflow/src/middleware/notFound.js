function notFound(req, res) {
  res.status(404).json({
    durum: 'hata',
    mesaj: req.method + ' ' + req.url + ' — böyle bir endpoint yok'
  });
}

module.exports = notFound;
