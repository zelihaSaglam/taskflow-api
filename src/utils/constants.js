// Görev alanlarının izin verilen değerleri
const STATUSES = ['pending', 'in-progress', 'completed'];
const PRIORITIES = ['low', 'medium', 'high'];

// Sıralamada kullanılabilecek alanlar
const SORT_FIELDS = ['createdAt', 'updatedAt', 'dueDate', 'title', 'priority', 'status'];

module.exports = { STATUSES, PRIORITIES, SORT_FIELDS };
