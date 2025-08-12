const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  description: String,
  specs: Object,
  costPrice: Number,
  stock: Number,
  oldPrice: Number,
  badge: String,
  image: String,
  images: [String]
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
