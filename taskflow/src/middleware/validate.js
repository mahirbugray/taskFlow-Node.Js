var taskSemasi = {
  title:       { zorunlu: true,  tip: 'string', minUzunluk: 1, maxUzunluk: 100 },
  description: { zorunlu: false, tip: 'string', maxUzunluk: 500 },
  status:      { zorunlu: false, tip: 'string', secenekler: ['todo', 'in-progress', 'done'] },
  priority:    { zorunlu: false, tip: 'string', secenekler: ['low', 'medium', 'high'] },
  tags:        { zorunlu: false, tip: 'array' },
  projectId:   { zorunlu: false, tip: 'string' },
  dueDate:     { zorunlu: false, tip: 'string' }
};

var projectSemasi = {
  name:        { zorunlu: true,  tip: 'string', minUzunluk: 1, maxUzunluk: 100 },
  description: { zorunlu: false, tip: 'string', maxUzunluk: 500 },
  status:      { zorunlu: false, tip: 'string', secenekler: ['active', 'archived'] },
  tags:        { zorunlu: false, tip: 'array' }
};

// partial=true → PATCH için (zorunlu alanlar atlanabilir)
function validate(semaAdi, partial) {
  var semalar = { task: taskSemasi, project: projectSemasi };

  return function (req, res, next) {
    var sema = semalar[semaAdi];
    var hatalar = [];

    for (var alan in sema) {
      var kural = sema[alan];
      var deger = req.body[alan];

      if (deger === undefined) {
        if (kural.zorunlu && !partial) {
          hatalar.push("'" + alan + "' alanı zorunludur");
        }
        continue;
      }

      if (kural.tip === 'array') {
        if (!Array.isArray(deger)) {
          hatalar.push("'" + alan + "' bir dizi olmalıdır");
        }
      } else if (typeof deger !== kural.tip) {
        hatalar.push("'" + alan + "' " + kural.tip + " tipinde olmalıdır");
      }

      if (kural.minUzunluk && typeof deger === 'string' && deger.trim().length < kural.minUzunluk) {
        hatalar.push("'" + alan + "' en az " + kural.minUzunluk + " karakter olmalıdır");
      }

      if (kural.maxUzunluk && typeof deger === 'string' && deger.length > kural.maxUzunluk) {
        hatalar.push("'" + alan + "' en fazla " + kural.maxUzunluk + " karakter olabilir");
      }

      if (kural.secenekler && !kural.secenekler.includes(deger)) {
        hatalar.push("'" + alan + "' şunlardan biri olmalıdır: " + kural.secenekler.join(', '));
      }
    }

    if (hatalar.length > 0) {
      return res.status(400).json({ durum: 'hata', hatalar: hatalar });
    }

    next();
  };
}

module.exports = { validate };
