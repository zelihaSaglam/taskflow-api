// Görev endpoint'lerinin istek/yanıt işlemleri
const taskService = require('../services/taskService');
const { STATUSES, PRIORITIES, SORT_FIELDS } = require('../utils/constants');

// Async hataları errorHandler'a iletmek için yardımcı
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// GET /tasks  (?status= &priority= &assignee= &sort= &order= &page= &limit=)
const listTasks = asyncHandler(async (req, res) => {
  const { status, priority, assignee, sort, order } = req.query;

  // Sorgu parametresi kontrolleri
  if (status && !STATUSES.includes(status)) {
    return res.status(400).json({ success: false, message: `status şunlardan biri olmalıdır: ${STATUSES.join(', ')}` });
  }
  if (priority && !PRIORITIES.includes(priority)) {
    return res.status(400).json({ success: false, message: `priority şunlardan biri olmalıdır: ${PRIORITIES.join(', ')}` });
  }
  if (sort && !SORT_FIELDS.includes(sort)) {
    return res.status(400).json({ success: false, message: `sort şunlardan biri olmalıdır: ${SORT_FIELDS.join(', ')}` });
  }
  if (order && !['asc', 'desc'].includes(order)) {
    return res.status(400).json({ success: false, message: 'order asc veya desc olmalıdır' });
  }

  let tasks = await taskService.getAll();
  tasks = taskService.filterTasks(tasks, { status, priority, assignee });
  tasks = taskService.sortTasks(tasks, sort, order);

  // page veya limit verildiyse sayfalı döndür
  if (req.query.page !== undefined || req.query.limit !== undefined) {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({ success: false, message: 'page ≥ 1 ve 1 ≤ limit ≤ 100 tam sayı olmalıdır' });
    }
    const { data, pagination } = taskService.paginate(tasks, page, limit);
    return res.json({ success: true, count: data.length, pagination, data });
  }

  res.json({ success: true, count: tasks.length, data: tasks });
});

// GET /tasks/search?keyword=backend
const searchTasks = asyncHandler(async (req, res) => {
  const keyword = (req.query.keyword || '').trim();
  if (!keyword) {
    return res.status(400).json({ success: false, message: 'keyword parametresi zorunludur' });
  }
  const tasks = taskService.search(await taskService.getAll(), keyword);
  res.json({ success: true, keyword, count: tasks.length, data: tasks });
});

// GET /tasks/assignee/:name
const listByAssignee = asyncHandler(async (req, res) => {
  const tasks = taskService.filterTasks(await taskService.getAll(), { assignee: req.params.name });
  res.json({ success: true, assignee: req.params.name, count: tasks.length, data: tasks });
});

// GET /tasks/:id
const getTask = asyncHandler(async (req, res) => {
  const task = await taskService.getById(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: `Görev bulunamadı: ${req.params.id}` });
  }
  res.json({ success: true, data: task });
});

// POST /tasks
const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.create(req.body);
  res.status(201).json({ success: true, message: 'Görev oluşturuldu', data: task });
});

// PUT /tasks/:id  (tam güncelleme)
const replaceTask = asyncHandler(async (req, res) => {
  const task = await taskService.update(req.params.id, req.body, true);
  if (!task) {
    return res.status(404).json({ success: false, message: `Görev bulunamadı: ${req.params.id}` });
  }
  res.json({ success: true, message: 'Görev güncellendi', data: task });
});

// PATCH /tasks/:id  (kısmi güncelleme)
const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.update(req.params.id, req.body, false);
  if (!task) {
    return res.status(404).json({ success: false, message: `Görev bulunamadı: ${req.params.id}` });
  }
  res.json({ success: true, message: 'Görev güncellendi', data: task });
});

// DELETE /tasks/:id
const deleteTask = asyncHandler(async (req, res) => {
  const task = await taskService.remove(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: `Görev bulunamadı: ${req.params.id}` });
  }
  res.json({ success: true, message: 'Görev silindi', data: task });
});

module.exports = {
  listTasks,
  searchTasks,
  listByAssignee,
  getTask,
  createTask,
  replaceTask,
  updateTask,
  deleteTask,
};
