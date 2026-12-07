// Temel Middleware — Logger
// Her isteğin method, endpoint, zaman damgası (ve yanıt kodu + süresi) bilgisini
// hem konsola hem de logs/requests.log dosyasına yazar.
const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, '..', '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'requests.log');

// logs klasörü yoksa oluştur
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

function logger(req, res, next) {
  const start = Date.now();
  const timestamp = new Date().toISOString();

  // Yanıt gönderildiğinde durum kodunu ve süreyi de ekleyerek kaydet
  res.on('finish', () => {
    const duration = Date.now() - start;
    const line = `[${timestamp}] ${req.method} ${req.originalUrl} → ${res.statusCode} (${duration}ms)`;

    console.log(line);
    fs.appendFile(LOG_FILE, line + '\n', (err) => {
      if (err) console.error('Log dosyasına yazılamadı:', err.message);
    });
  });

  next();
}

module.exports = logger;
