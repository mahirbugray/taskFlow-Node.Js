function applyQuery(items, query) {
  let sonuc = [...items];

  // Arama — ?q=kelime
  if (query.q) {
    const arama = query.q.toLowerCase();
    sonuc = sonuc.filter(function (item) {
      return (
        (item.title && item.title.toLowerCase().includes(arama)) ||
        (item.description && item.description.toLowerCase().includes(arama)) ||
        (item.name && item.name.toLowerCase().includes(arama))
      );
    });
  }

  // Filtreler — ?status=todo  ?priority=high  ?projectId=xxx
  if (query.status) {
    sonuc = sonuc.filter(function (item) { return item.status === query.status; });
  }
  if (query.priority) {
    sonuc = sonuc.filter(function (item) { return item.priority === query.priority; });
  }
  if (query.projectId) {
    sonuc = sonuc.filter(function (item) { return item.projectId === query.projectId; });
  }

  // Etiket filtresi — ?tags=frontend,bug (hepsi olsun)
  if (query.tags) {
    var etiketler = query.tags.split(',').map(function (t) { return t.trim(); });
    sonuc = sonuc.filter(function (item) {
      return etiketler.every(function (etiket) {
        return item.tags && item.tags.includes(etiket);
      });
    });
  }

  // Sıralama — ?sort=createdAt&order=asc
  var sortField = query.sort || 'createdAt';
  var siralama = query.order === 'asc' ? 1 : -1;
  sonuc.sort(function (a, b) {
    if (a[sortField] < b[sortField]) return -1 * siralama;
    if (a[sortField] > b[sortField]) return 1 * siralama;
    return 0;
  });

  // Sayfalama — ?page=1&limit=10
  var page = Math.max(1, parseInt(query.page) || 1);
  var limit = Math.max(1, parseInt(query.limit) || 10);
  var total = sonuc.length;
  var totalPages = Math.ceil(total / limit);
  var baslangic = (page - 1) * limit;
  var data = sonuc.slice(baslangic, baslangic + limit);

  return {
    data: data,
    meta: {
      total: total,
      page: page,
      limit: limit,
      totalPages: totalPages,
      sonrakiSayfa: page < totalPages,
      oncekiSayfa: page > 1
    }
  };
}

module.exports = { applyQuery };
