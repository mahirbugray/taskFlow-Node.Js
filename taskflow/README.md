# TaskFlow API

Node.js ve Express.js ile geliştirilmiş tam kapsamlı REST API projesi. Görev ve proje yönetimini JSON dosya kalıcılığı ile sağlar.

## Özellikler

- **İki Kaynak**: Tasks (Görevler) ve Projects (Projeler)
- **Tam CRUD**: GET, POST, PUT, PATCH, DELETE
- **Özel Rotalar**: overdue, tags, toggle-status, bulk-delete, iç içe kaynak
- **Middleware Zinciri**: Logger, Validation, Not Found, Error Handler
- **Query String**: Arama, filtreleme, sıralama, sayfalama, etiket filtresi
- **Cascade Delete**: Proje silindiğinde ilgili taskların `projectId` alanı otomatik `null` yapılır
- **Doğru HTTP Kodları**: 200, 201, 204, 400, 404, 500

## Kurulum

```bash
npm install
```

`.env.example` dosyasını kopyalayıp `.env` oluştur:

```bash
cp .env.example .env
```

```
# .env.example
PORT=3000
```

## Çalıştırma

```bash
# Geliştirme (nodemon ile)
npm run dev

# Production
npm start
```

API `http://localhost:3000` adresinde çalışır.

## Postman ile Test

`postman/TaskFlow.postman_collection.json` dosyasını Postman'de **Import** et. Collection; Projects, Tasks ve hata senaryolarını (400/404) içerir. `projectId` ve `taskId` değişkenleri, oluşturma isteklerinden sonra otomatik dolar. Sunucu `http://localhost:3000` üzerinde çalışırken istekleri sırayla çalıştırabilirsin.

## Klasör Yapısı

```
taskflow/
├── server.js           ← dotenv + app.listen
├── .env
├── .gitignore
├── package.json
├── data/
│   ├── tasks.json
│   └── projects.json
└── src/
    ├── app.js          ← Express config + route bağlantıları
    ├── middleware/
    │   ├── logger.js       ← Renk kodlu konsol çıktısı + response time
    │   ├── validate.js     ← Şema tabanlı body doğrulama
    │   ├── notFound.js     ← 404 handler
    │   └── errorHandler.js ← Global hata handler (4 parametre)
    ├── routes/
    │   ├── tasks.js
    │   └── projects.js
    └── utils/
        ├── fileStore.js    ← JSON okuma/yazma
        └── queryHelpers.js ← Filtre, sıralama, sayfalama
```

## Endpoints

### Tasks — `/tasks`

| Metot  | Yol                     | Açıklama                       | Kod      |
|--------|-------------------------|--------------------------------|----------|
| GET    | /tasks                  | Tüm görevleri listele          | 200      |
| GET    | /tasks/stats            | İstatistikler                  | 200      |
| GET    | /tasks/overdue          | Süresi geçmiş görevler         | 200      |
| GET    | /tasks/tags             | Tüm etiketler                  | 200      |
| GET    | /tasks/:id              | Tek görev                      | 200/404  |
| POST   | /tasks                  | Yeni görev oluştur             | 201/400  |
| PUT    | /tasks/:id              | Görevi tamamen güncelle        | 200/404  |
| PATCH  | /tasks/:id              | Görevi kısmen güncelle         | 200/404  |
| PATCH  | /tasks/:id/toggle-status| Durumu döndür (todo→in-progress→done) | 200 |
| POST   | /tasks/bulk-delete      | Toplu silme                    | 200/400/404 |
| DELETE | /tasks/:id              | Görevi sil                     | 204/404  |

### Projects — `/projects`

| Metot  | Yol                     | Açıklama                       | Kod      |
|--------|-------------------------|--------------------------------|----------|
| GET    | /projects               | Tüm projeleri listele          | 200      |
| GET    | /projects/:id           | Tek proje                      | 200/404  |
| GET    | /projects/:id/tasks     | Projenin görevleri             | 200/404  |
| POST   | /projects               | Yeni proje oluştur             | 201/400  |
| PUT    | /projects/:id           | Projeyi tamamen güncelle       | 200/404  |
| PATCH  | /projects/:id           | Projeyi kısmen güncelle        | 200/404  |
| DELETE | /projects/:id           | Projeyi sil (cascade)          | 204/404  |

## Query String Parametreleri

```
GET /tasks?q=express              → title/description'da arama
GET /tasks?status=todo            → duruma göre filtrele
GET /tasks?priority=high          → önceliğe göre filtrele
GET /tasks?projectId=<uuid>       → projeye göre filtrele
GET /tasks?tags=backend,bug       → etiketlere göre filtrele (AND)
GET /tasks?sort=createdAt&order=desc → sıralama (varsayılan: createdAt desc)
GET /tasks?page=2&limit=10        → sayfalama
```

Sayfalama yanıtı `meta` objesi içerir:

```json
{
  "durum": "basarili",
  "data": [...],
  "meta": {
    "total": 42,
    "page": 2,
    "limit": 10,
    "totalPages": 5,
    "sonraki": 3,
    "onceki": 1
  }
}
```

## Veri Modeli

### Task

```json
{
  "id": "uuid",
  "title": "string (zorunlu)",
  "description": "string",
  "status": "todo | in-progress | done",
  "priority": "low | medium | high",
  "tags": ["string"],
  "projectId": "uuid | null",
  "dueDate": "ISO 8601",
  "createdAt": "ISO 8601",
  "updatedAt": "ISO 8601"
}
```

### Project

```json
{
  "id": "uuid",
  "name": "string (zorunlu)",
  "description": "string",
  "status": "active | archived",
  "tags": ["string"],
  "createdAt": "ISO 8601",
  "updatedAt": "ISO 8601"
}
```

## Middleware Zinciri

```
İstek → Logger → Validate → Route Handler → (hata varsa) → errorHandler → Yanıt
                                           → notFound (eşleşen route yoksa)
```

- **Logger**: Her isteği `[200] GET /tasks 12ms` formatında renkli loglar
- **Validate**: POST/PUT için tüm alanları, PATCH için sadece gönderilen alanları doğrular
- **notFound**: Tanımsız route'lara 404 döner
- **errorHandler**: 4 parametreli Express pattern ile global hata yakalar, 500 döner

## Teknolojiler

| Paket     | Versiyon | Kullanım                            |
|-----------|----------|-------------------------------------|
| express   | ^4.18.3  | HTTP framework                      |
| uuid      | ^9.0.1   | Benzersiz ID üretimi                |
| dotenv    | ^16.4.5  | Ortam değişkenleri                  |
| nodemon   | ^3.1.0   | Geliştirmede otomatik yeniden başlatma |

---

**Software Persona · 20. Dönem · Eğitmen: Musa Kolcuk**
