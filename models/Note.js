const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true }
}, { 
  timestamps: true,
  toJSON: { virtuals: true }, 
  toObject: { virtuals: true }
});

noteSchema.virtual('id').get(function() {
  return this._id.toString();
});

module.exports = mongoose.model('Note', noteSchema);