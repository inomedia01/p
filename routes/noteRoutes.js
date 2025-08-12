const express = require('express');
const { getNotes, createNote, deleteNote } = require('../controllers/noteController');
const authMiddleware = require('../middlewares/authMiddleware'); 

const router = express.Router();

router.get('/', authMiddleware.requireLogin, getNotes);
router.post('/', authMiddleware.requireLogin, createNote);
router.delete('/:id', authMiddleware.requireLogin, deleteNote); // Tambahkan route delete

module.exports = router;