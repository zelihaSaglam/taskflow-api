// İsteğe Bağlı 02 — Validation Middleware
// title, description, priority, assignee (ve status, dueDate) alanlarını doğrular.
// Hata varsa 400 Bad Request ile açıklayıcı mesaj döner.
const { STATUSES, PRIORITIES } = require('../utils/constants');

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

// partial = true → PATCH: sadece gönderilen alanlar kontrol edilir
function validate(body, partial) {
  const errors = [];
  const has = (key) => body[key] !== undefined;

  // title
  if (!partial || has('title')) {
    if (!isNonEmptyString(body.title)) {
      errors.push('title zorunludur ve boş olamaz');
    } else if (body.title.trim().length < 3 || body.title.trim().length > 100) {
      errors.push('title 3-100 karakter arasında olmalıdır');
    }
  }

  // description
  if (!partial || has('description')) {
    if (!isNonEmptyString(body.description)) {
      errors.push('description zorunludur ve boş olamaz');
    } else if (body.description.trim().length > 500) {
      errors.push('description en fazla 500 karakter olabilir');
    }
  }

  // priority
  if (!partial || has('priority')) {
    if (!PRIORITIES.includes(body.priority)) {
      errors.push(`priority şunlardan biri olmalıdır: ${PRIORITIES.join(', ')}`);
    }
  }

  // assignee
  if (!partial || has('assignee')) {
    if (!isNonEmptyString(body.assignee)) {
      errors.push('assignee zorunludur ve boş olamaz');
    }
  }

  // status (opsiyonel — gönderilmezse 'pending' olur)
  if (has('status') && !STATUSES.includes(body.status)) {
    errors.push(`status şunlardan biri olmalıdır: ${STATUSES.join(', ')}`);
  }

  // dueDate (opsiyonel — YYYY-MM-DD)
  if (has('dueDate') && body.dueDate !== null) {
    const valid = /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate) && !isNaN(Date.parse(body.dueDate));
    if (!valid) errors.push('dueDate YYYY-MM-DD formatında geçerli bir tarih olmalıdır');
  }

  return errors;
}

function makeValidator(partial) {
  return (req, res, next) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ success: false, message: 'İstek gövdesi JSON nesnesi olmalıdır' });
    }
    if (partial && Object.keys(req.body).length === 0) {
      return res.status(400).json({ success: false, message: 'Güncellenecek en az bir alan gönderilmelidir' });
    }

    const errors = validate(req.body, partial);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: 'Doğrulama hatası', errors });
    }
    next();
  };
}

module.exports = {
  validateCreate: makeValidator(false), // POST ve PUT
  validateUpdate: makeValidator(true),  // PATCH
};
