// /reports altındaki endpoint'ler
const express = require('express');
const controller = require('../controllers/reportController');

const router = express.Router();

router.get('/completed', controller.completed);
router.get('/pending', controller.pending);
router.get('/summary', controller.summary);

module.exports = router;
