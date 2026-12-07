// /tasks altındaki tüm endpoint'ler
const express = require('express');
const controller = require('../controllers/taskController');
const { validateCreate, validateUpdate } = require('../middlewares/validateTask');

const router = express.Router();

// Not: /search ve /assignee/:name, /:id'den ÖNCE tanımlanmalı;
// yoksa "search" kelimesi bir id gibi yakalanır.
router.get('/search', controller.searchTasks);
router.get('/assignee/:name', controller.listByAssignee);

router.get('/', controller.listTasks);
router.post('/', validateCreate, controller.createTask);

router.get('/:id', controller.getTask);
router.put('/:id', validateCreate, controller.replaceTask);
router.patch('/:id', validateUpdate, controller.updateTask);
router.delete('/:id', controller.deleteTask);

module.exports = router;
