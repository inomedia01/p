const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/', messageController.createMessage);
router.get('/', authMiddleware.requireLogin, messageController.getAllMessages);
router.put('/:id/read', authMiddleware.requireLogin, messageController.markAsRead);
router.delete('/:id', authMiddleware.requireLogin, messageController.deleteMessage);

module.exports = router;