// İsteğe Bağlı 03 — Raporlama servisleri
const taskService = require('../services/taskService');
const { STATUSES, PRIORITIES } = require('../utils/constants');

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// GET /reports/completed
const completed = asyncHandler(async (req, res) => {
  const tasks = await taskService.getAll();
  const count = tasks.filter((t) => t.status === 'completed').length;
  res.json({ success: true, data: { completed: count } });
});

// GET /reports/pending  (tamamlanmamış: pending + in-progress)
const pending = asyncHandler(async (req, res) => {
  const tasks = await taskService.getAll();
  const waiting = tasks.filter((t) => t.status === 'pending').length;
  const inProgress = tasks.filter((t) => t.status === 'in-progress').length;
  res.json({
    success: true,
    data: { pending: waiting, inProgress, totalOpen: waiting + inProgress },
  });
});

// GET /reports/summary
const summary = asyncHandler(async (req, res) => {
  const tasks = await taskService.getAll();
  const today = new Date().toISOString().slice(0, 10);

  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  const byPriority = Object.fromEntries(PRIORITIES.map((p) => [p, 0]));
  const byAssignee = {};
  let overdue = 0;

  for (const t of tasks) {
    byStatus[t.status] = (byStatus[t.status] || 0) + 1;
    byPriority[t.priority] = (byPriority[t.priority] || 0) + 1;
    byAssignee[t.assignee] = (byAssignee[t.assignee] || 0) + 1;
    if (t.dueDate && t.dueDate < today && t.status !== 'completed') overdue++;
  }

  const total = tasks.length;
  const completionRate = total ? Math.round((byStatus.completed / total) * 100) : 0;

  res.json({
    success: true,
    data: {
      totalTasks: total,
      completionRate: `%${completionRate}`,
      overdue,
      byStatus,
      byPriority,
      byAssignee,
    },
  });
});

module.exports = { completed, pending, summary };
