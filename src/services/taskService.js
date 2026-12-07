// İş mantığı: görevleri okuma, ekleme, güncelleme, silme, filtreleme
const crypto = require('crypto');
const { readTasks, writeTasks } = require('../utils/fileDb');
const { PRIORITIES } = require('../utils/constants');

const EDITABLE_FIELDS = ['title', 'description', 'status', 'priority', 'assignee', 'dueDate'];

// Gövdeden sadece izin verilen alanları al, metinleri kırp
function pickFields(body) {
  const data = {};
  for (const key of EDITABLE_FIELDS) {
    if (body[key] !== undefined) {
      data[key] = typeof body[key] === 'string' ? body[key].trim() : body[key];
    }
  }
  return data;
}

async function getAll() {
  return readTasks();
}

async function getById(id) {
  const tasks = await readTasks();
  return tasks.find((t) => t.id === id) || null;
}

async function create(body) {
  const tasks = await readTasks();
  const now = new Date().toISOString();
  const data = pickFields(body);

  const task = {
    id: crypto.randomUUID(),
    title: data.title,
    description: data.description,
    status: data.status || 'pending',
    priority: data.priority || 'medium',
    assignee: data.assignee,
    dueDate: data.dueDate || null,
    createdAt: now,
    updatedAt: now,
  };

  tasks.push(task);
  await writeTasks(tasks);
  return task;
}

// replace = true → PUT (tüm alanlar değişir), false → PATCH (sadece gelenler)
async function update(id, body, replace = false) {
  const tasks = await readTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return null;

  const old = tasks[index];
  const data = pickFields(body);

  const updated = replace
    ? {
        id: old.id,
        title: data.title,
        description: data.description,
        status: data.status || 'pending',
        priority: data.priority,
        assignee: data.assignee,
        dueDate: data.dueDate || null,
        createdAt: old.createdAt,
        updatedAt: new Date().toISOString(),
      }
    : { ...old, ...data, updatedAt: new Date().toISOString() };

  tasks[index] = updated;
  await writeTasks(tasks);
  return updated;
}

async function remove(id) {
  const tasks = await readTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return null;

  const [deleted] = tasks.splice(index, 1);
  await writeTasks(tasks);
  return deleted;
}

// ---------- İsteğe Bağlı 01: filtreleme, sıralama, sayfalama ----------

function filterTasks(tasks, { status, priority, assignee }) {
  return tasks.filter(
    (t) =>
      (!status || t.status === status) &&
      (!priority || t.priority === priority) &&
      (!assignee || t.assignee.toLowerCase() === String(assignee).toLowerCase())
  );
}

function sortTasks(tasks, sort, order) {
  if (!sort) return tasks;
  const dir = order === 'desc' ? -1 : 1;

  const value = (t) => {
    if (sort === 'priority') return PRIORITIES.indexOf(t.priority); // low < medium < high
    const v = t[sort];
    return v === null || v === undefined ? '' : String(v).toLowerCase();
  };

  return [...tasks].sort((a, b) => {
    const va = value(a);
    const vb = value(b);
    if (va < vb) return -1 * dir;
    if (va > vb) return 1 * dir;
    return 0;
  });
}

function paginate(tasks, page, limit) {
  const total = tasks.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  return {
    data: tasks.slice(start, start + limit),
    pagination: { page, limit, total, totalPages },
  };
}

function search(tasks, keyword) {
  const k = keyword.toLowerCase();
  return tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(k) ||
      t.description.toLowerCase().includes(k) ||
      t.assignee.toLowerCase().includes(k)
  );
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
  filterTasks,
  sortTasks,
  paginate,
  search,
};
