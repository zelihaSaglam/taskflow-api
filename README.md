# TaskFlow API

Görev ve Proje Yönetim Sistemi için **Node.js + Express.js** ile geliştirilmiş bir REST API.
Görev oluşturma, listeleme, detay görüntüleme, güncelleme ve silme (CRUD) işlemlerini destekler; tüm istekler bir **Logger middleware** ile kayıt altına alınır.

> Node.js Backend Programlama Eğitimi — Bitirme Projesi

---

## 🧰 Gereksinimler

- [Node.js](https://nodejs.org) **18 veya üzeri** (kontrol: `node -v`)
- npm (Node.js ile birlikte gelir)
- Test için [Postman](https://www.postman.com/downloads) (isteğe bağlı)

## 🚀 Kurulum ve Çalıştırma

```bash
# 1. Projeyi indir
git clone https://github.com/zelihaSaglam/taskflow-api.git
cd taskflow-api

# 2. Bağımlılıkları kur
npm install

# 3. Sunucuyu başlat
npm start          # normal mod
npm run dev        # geliştirme modu (dosya değişince otomatik yeniden başlar)
```

Sunucu çalışınca terminalde şu mesaj görünür:

```
🚀 TaskFlow API çalışıyor → http://localhost:3000
```

Tarayıcıda `http://localhost:3000/tasks` adresini açarak görev listesini görebilirsiniz.

> Farklı bir port için: `PORT=4000 npm start` (Windows PowerShell: `$env:PORT=4000; npm start`)

---

## 📁 Klasör Yapısı

```
taskflow-api/
├── data/
│   └── tasks.json              # Görevlerin saklandığı JSON dosyası
├── logs/
│   └── requests.log            # Logger'ın yazdığı istek kayıtları (otomatik oluşur)
├── postman/
│   └── TaskFlow.postman_collection.json
├── screenshots/                # Postman test ekran görüntüleri
├── src/
│   ├── server.js               # Sunucuyu başlatır
│   ├── app.js                  # Express kurulumu, middleware ve route bağlantıları
│   ├── routes/                 # URL → controller eşleştirmeleri
│   ├── controllers/            # İstek/yanıt işlemleri
│   ├── services/               # İş mantığı (CRUD, filtreleme)
│   ├── middlewares/            # logger, validateTask, notFound, errorHandler
│   └── utils/                  # JSON dosya okuma/yazma, sabitler
├── PROJE_TANITIM.md
├── package.json
└── README.md
```

---

## 🔌 Endpoint'ler

### Zorunlu — Görev Yönetimi (CRUD)

| Method | Endpoint | Açıklama | Başarılı Yanıt |
|---|---|---|---|
| `POST` | `/tasks` | Yeni görev ekler | `201 Created` |
| `GET` | `/tasks` | Tüm görevleri listeler | `200 OK` |
| `GET` | `/tasks/:id` | Bir görevin detayını getirir | `200 OK` |
| `PUT` | `/tasks/:id` | Görevi tamamen günceller | `200 OK` |
| `PATCH` | `/tasks/:id` | Görevin bazı alanlarını günceller | `200 OK` |
| `DELETE` | `/tasks/:id` | Görevi siler | `200 OK` |

Bulunamayan görev → `404 Not Found`

**Örnek istek — görev ekleme**

```http
POST /tasks
Content-Type: application/json

{
  "title": "Postman test görevi",
  "description": "CRUD testi için oluşturuldu",
  "priority": "high",
  "assignee": "zeliha",
  "dueDate": "2026-12-31"
}
```

**Örnek yanıt**

```json
{
  "success": true,
  "message": "Görev oluşturuldu",
  "data": {
    "id": "4371a95c-2c5e-45e9-9d0f-a553c8433122",
    "title": "Postman test görevi",
    "description": "CRUD testi için oluşturuldu",
    "status": "pending",
    "priority": "high",
    "assignee": "zeliha",
    "dueDate": "2026-12-31",
    "createdAt": "2026-12-07T10:13:02.462Z",
    "updatedAt": "2026-12-07T10:13:02.462Z"
  }
}
```

### Görev Veri Modeli

| Alan | Tip | Zorunlu | Değerler / Not |
|---|---|---|---|
| `id` | string (UUID) | otomatik | |
| `title` | string | ✔ | 3–100 karakter |
| `description` | string | ✔ | en fazla 500 karakter |
| `status` | string | | `pending` (varsayılan), `in-progress`, `completed` |
| `priority` | string | ✔ | `low`, `medium`, `high` |
| `assignee` | string | ✔ | görevin atandığı kişi |
| `dueDate` | string | | `YYYY-MM-DD` veya `null` |
| `createdAt` / `updatedAt` | string (ISO tarih) | otomatik | |

### İsteğe Bağlı — Ekstra Özellikler

| Özellik | Örnek |
|---|---|
| Duruma göre filtre | `GET /tasks?status=completed` |
| Önceliğe göre filtre | `GET /tasks?priority=high` |
| Arama | `GET /tasks/search?keyword=backend` |
| Kişiye göre listeleme | `GET /tasks/assignee/musa` |
| Sayfalama | `GET /tasks?page=1&limit=10` |
| Sıralama | `GET /tasks?sort=createdAt&order=desc` |
| Tamamlanan görev sayısı | `GET /reports/completed` |
| Bekleyen görev sayısı | `GET /reports/pending` |
| Genel özet | `GET /reports/summary` |

Filtreler birlikte de kullanılabilir: `GET /tasks?status=pending&priority=high&page=1&limit=5`

---

## 🧩 Middleware'ler

- **Logger** (`src/middlewares/logger.js`) — her isteğin method, endpoint, zaman damgası, durum kodu ve süresini konsola ve `logs/requests.log` dosyasına yazar:
  ```
  [2026-12-07T10:13:02.455Z] POST /tasks → 201 (7ms)
  ```
- **Validation** (`src/middlewares/validateTask.js`, isteğe bağlı) — eksik/geçersiz veride açıklayıcı mesajla `400 Bad Request` döner.
- **notFound / errorHandler** — tanımsız adresler için `404`, bozuk JSON için `400`, beklenmeyen hatalar için `500`.

---

## 🧪 Postman ile Test

1. Sunucuyu başlatın (`npm start`).
2. Postman → **Import** → `postman/TaskFlow.postman_collection.json`.
3. **Zorunlu CRUD** klasöründeki istekleri **1 → 5** sırasıyla çalıştırın.
   "1. Görev Ekle" isteği, oluşan görevin id'sini otomatik olarak kaydeder; sonraki istekler bu id'yi kullanır.
4. Silme işleminden sonra **3. Görev Detayı** isteğini tekrar çalıştırın → görev artık olmadığı için `404 Not Found` döner.
5. Tüm istekler Logger tarafından terminale ve `logs/requests.log` dosyasına yazılır.

### Test Ekran Görüntüleri

| İşlem | Ekran Görüntüsü |
|---|---|
| Görev ekleme | ![Ekleme](screenshots/01-create.png) |
| Görev listeleme | ![Listeleme](screenshots/02-list.png) |
| Görev detayı | ![Detay](screenshots/03-detail.png) |
| Görev güncelleme (PATCH) | ![PATCH](screenshots/04-update-patch.png) |
| Görev güncelleme (PUT) | ![PUT](screenshots/05-update-put.png) |
| Görev silme | ![Silme](screenshots/06-delete.png) |
| Logger çıktısı (terminal) | ![Logger](screenshots/07-logger.png) |
| Hata durumu — silinmiş görev (404) | ![404](screenshots/08-not-found.png) |

---

## 🛠 Kullanılan Teknolojiler

- Node.js
- Express.js 5
- JSON dosya tabanlı veri saklama (`fs` modülü)
- Postman
