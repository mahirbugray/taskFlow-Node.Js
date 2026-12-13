function logger(req, res, next) {
  var baslangic = Date.now();

  res.on('finish', function () {
    var sure = Date.now() - baslangic;
    var kod = res.statusCode;

    var renk;
    if (kod >= 500)      renk = '\x1b[31m'; // kırmızı — 5xx
    else if (kod >= 400) renk = '\x1b[33m'; // sarı    — 4xx
    else if (kod >= 300) renk = '\x1b[36m'; // cyan    — 3xx
    else                 renk = '\x1b[32m'; // yeşil   — 2xx

    var sifir = '\x1b[0m';
    var tarih = new Date().toLocaleString('tr-TR');

    console.log(
      renk + '[' + kod + ']' + sifir,
      req.method.padEnd(7),
      req.url.padEnd(40),
      sure + 'ms',
      '—',
      tarih
    );
  });

  next();
}

module.exports = logger;
