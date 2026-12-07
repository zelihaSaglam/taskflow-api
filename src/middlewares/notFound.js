// Tanımlı olmayan bir adrese istek gelirse 404 döner
function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Endpoint bulunamadı: ${req.method} ${req.originalUrl}`,
  });
}

module.exports = notFound;
