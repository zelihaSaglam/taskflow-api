# TaskFlow — Proje Tanıtım Dokümanı

**Görev ve Proje Yönetim Sistemi API'si**
Node.js ile Backend Programlama — Bitirme Projesi
Hazırlayan: Zeliha Sağlam · Aralık 2026

---

## 1. Projenin Amacı

Bu projenin amacı, eğitim boyunca öğrenilen Node.js, Express.js, REST API tasarımı, routing, middleware ve CRUD konularını gerçek hayatta kullanılabilecek bir uygulama üzerinde göstermektir. Bu doğrultuda bir ekibin görevlerini yönetebileceği **TaskFlow** adlı bir REST API geliştirilmiştir.

## 2. Senaryo

Bir yazılım şirketi, ekip içindeki görevleri ve çalışanların sorumluluklarını tek bir sistem üzerinden takip etmek istemektedir. Şu an görevler dağınık şekilde (mesajlar, tablolar) tutulduğu için kimin hangi işle uğraştığı, hangi işlerin bittiği ve hangilerinin acil olduğu net değildir.

TaskFlow bu ihtiyaca cevap verir:

- Yönetici yeni bir görev oluşturur ve bir çalışana **atar**.
- Görevin **önceliği** (düşük / orta / yüksek) ve **son tarihi** belirlenir.
- Çalışan işe başladığında görevin **durumunu** "devam ediyor", bitirdiğinde "tamamlandı" olarak günceller.
- Gereksiz hale gelen görevler sistemden silinir.

Sistem tamamen REST API mantığında çalışır; bu sayede ileride bir web paneli veya mobil uygulama aynı API'ye bağlanabilir.

## 3. Sistem Özellikleri

### Zorunlu özellikler

| Özellik | Endpoint |
|---|---|
| Görev ekleme | `POST /tasks` |
| Görev listeleme | `GET /tasks` |
| Görev detayı | `GET /tasks/:id` |
| Görev güncelleme | `PUT /tasks/:id`, `PATCH /tasks/:id` |
| Görev silme | `DELETE /tasks/:id` |
| İstek kaydı (Logger) | Tüm istekler — konsol + `logs/requests.log` |

### Ekstra (isteğe bağlı) özellikler

- **Filtreleme, arama, sayfalama ve sıralama:** duruma, önceliğe ve kişiye göre listeleme; anahtar kelimeyle arama
- **Validation middleware:** eksik veya hatalı veri gönderildiğinde açıklayıcı hata mesajı ile `400 Bad Request`
- **Raporlama:** tamamlanan/bekleyen görev sayıları ve genel sistem özeti (`/reports/summary`)

## 4. Veri Modeli

Her görev aşağıdaki alanlardan oluşur ve `data/tasks.json` dosyasında saklanır. Böylece sunucu yeniden başlatıldığında veriler kaybolmaz.

| Alan | Açıklama |
|---|---|
| `id` | Otomatik oluşturulan benzersiz kimlik (UUID) |
| `title` | Görev başlığı |
| `description` | Görev açıklaması |
| `status` | `pending` · `in-progress` · `completed` |
| `priority` | `low` · `medium` · `high` |
| `assignee` | Görevin atandığı çalışan |
| `dueDate` | Son tarih (isteğe bağlı) |
| `createdAt`, `updatedAt` | Oluşturulma ve son güncellenme zamanı |

## 5. Mimari

Proje, her katmanın tek bir işten sorumlu olduğu katmanlı bir yapıyla geliştirilmiştir:

```
İstek → Logger → Router → (Validation) → Controller → Service → JSON dosyası
                                                              ↓
                                       Yanıt ← Controller ← Service
```

| Katman | Görevi |
|---|---|
| `routes/` | Hangi URL'nin hangi fonksiyona gideceğini belirler |
| `middlewares/` | Logger, doğrulama, 404 ve hata yönetimi |
| `controllers/` | İsteği alır, uygun HTTP durum kodu ile yanıt döner |
| `services/` | İş mantığı: ekleme, güncelleme, filtreleme |
| `utils/` | JSON dosyasını okuma/yazma ve sabit değerler |

## 6. Kullanılan Teknolojiler

- **Node.js** — çalışma ortamı
- **Express.js** — sunucu ve routing
- **fs modülü** — JSON dosyası ile veri saklama
- **Postman** — API testleri

## 7. Test

Tüm CRUD endpoint'leri Postman ile test edilmiş ve beklenen durum kodlarını (`201`, `200`, `404`) döndürdükleri doğrulanmıştır. Ekran görüntüleri `screenshots/` klasöründe, kurulum adımları `README.md` dosyasındadır.
