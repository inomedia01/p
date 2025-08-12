const Note = require('../models/Note');

exports.getNotes = async (req, res, next) => {
  try {
    const notes = await Note.find();
    res.json(notes);
  } catch (err) {
    next(err);
  }
};

exports.createNote = async (req, res, next) => {
  try {
    const note = await Note.create(req.body);
    res.status(201).json(note);
  } catch (err) {
    next(err);
  }
};

// Tambahkan fungsi deleteNote
exports.deleteNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const note = await Note.findByIdAndDelete(id);
    
    if (!note) {
      return res.status(404).json({ error: 'Catatan tidak ditemukan' });
    }
    
    res.json(note);
  } catch (err) {
    next(err);
  }
};