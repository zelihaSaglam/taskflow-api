// Merkezi hata yakalayıcı — 4 parametreli olması Express'e bunun hata middleware'i olduğunu söyler
function errorHandler(err, req, res, next) {
  // Bozuk JSON gövdesi (ör. eksik tırnak)
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Geçersiz JSON formatı',
    });
  }

  console.error('Sunucu hatası:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Sunucu hatası',
  });
}

module.exports = errorHandler;
