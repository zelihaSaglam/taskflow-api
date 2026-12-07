// Express uygulamasının kurulumu: middleware'ler ve route'lar burada bağlanır
const express = require('express');

const logger = require('./middlewares/logger');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');
const taskRoutes = require('./routes/taskRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();

// 1) Gövdeyi JSON olarak okumak için
app.use(express.json());

// 2) Logger: her isteği konsola ve logs/requests.log dosyasına yazar
app.use(logger);

// 3) Karşılama / sağlık kontrolü
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'TaskFlow API çalışıyor',
    endpoints: {
      tasks: '/tasks',
      reports: '/reports/summary',
    },
  });
});

// 4) Route'lar
app.use('/tasks', taskRoutes);
app.use('/reports', reportRoutes);

// 5) Bulunamayan adresler ve hata yakalayıcı (en sonda olmalı)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
