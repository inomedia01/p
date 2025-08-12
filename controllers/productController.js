const Product = require('../models/Product');
const fs = require('fs');
const path = require('path');

// Fungsi untuk menghapus gambar
const deleteImage = (imagePath) => {
  try {
    const filePath = path.join(__dirname, '../public', imagePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (err) {
    console.error('Error deleting image:', err);
    return false;
  }
};

exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const categories = await Product.distinct('category');
    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { name, price, category, description, specs, costPrice, stock, oldPrice, badge } = req.body;
    
    if (!name || !price || !category) {
      return res.status(400).json({ error: 'Nama, harga, dan kategori wajib diisi' });
    }
    
    if (isNaN(price)) {
      return res.status(400).json({ error: 'Harga harus berupa angka' });
    }
    
    let images = [];
    if (req.files['images']) {
      images = req.files['images'].map(file => `/uploads/${file.filename}`);
    }
    
    const imageFile = req.files['image'] ? req.files['image'][0] : null;
    if (!imageFile) {
      return res.status(400).json({ error: 'Gambar utama wajib diunggah' });
    }
    
    const product = new Product({
      name,
      price,
      category,
      description,
      specs: specs ? JSON.parse(specs) : {},
      costPrice,
      stock,
      oldPrice,
      badge,
      image: `/uploads/${imageFile.filename}`,
      images: images.length > 0 ? images : [`/uploads/${imageFile.filename}`],
    });
    
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, category, description, specs, costPrice, stock, oldPrice, badge, removedImages } = req.body;
    
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ error: 'Produk tidak ditemukan' });
    }
    
    // Update fields
    if (name) product.name = name;
    if (price) product.price = price;
    if (category) product.category = category;
    if (description) product.description = description;
    
    // Handle specs parsing
    if (specs) {
      try {
        product.specs = typeof specs === 'string' ? JSON.parse(specs) : specs;
      } catch (e) {
        console.error('Error parsing specs:', e);
        product.specs = {};
      }
    }
    
    if (costPrice) product.costPrice = costPrice;
    if (stock) product.stock = stock;
    if (oldPrice) product.oldPrice = oldPrice;
    if (badge) product.badge = badge;
    
    // Handle image uploads
    if (req.files && req.files['image']) {
      // Delete old main image
      if (product.image) deleteImage(product.image);
      // Set new main image
      product.image = `/uploads/${req.files['image'][0].filename}`;
      
      // Add to images array if not exists
      if (!product.images.includes(product.image)) {
        product.images.push(product.image);
      }
    }
    
    // Handle additional images
    if (req.files && req.files['images']) {
      const newImages = req.files['images'].map(file => `/uploads/${file.filename}`);
      product.images = [...product.images, ...newImages];
    }
    
    // Handle removed images
    if (removedImages) {
      let removed = [];
      try {
        // Try parsing if it's a JSON string
        removed = typeof removedImages === 'string' ? JSON.parse(removedImages) : removedImages;
      } catch (e) {
        // Fallback to array
        removed = Array.isArray(removedImages) ? removedImages : [removedImages];
      }
      
      // Delete images from server
      removed.forEach(img => {
        if (img !== product.image) { // Don't delete main image
          deleteImage(img);
        }
      });
      
      // Filter out removed images
      product.images = product.images.filter(img => !removed.includes(img));
    }
    
    // Ensure at least one image exists
    if (product.images.length === 0 && product.image) {
      product.images = [product.image];
    }
    
    await product.save();
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndDelete(id);
    
    if (!product) {
      return res.status(404).json({ error: 'Produk tidak ditemukan' });
    }
    
    // Delete all associated images
    const allImages = [...new Set([product.image, ...product.images])];
    allImages.forEach(img => deleteImage(img));
    
    res.json({ message: 'Produk berhasil dihapus' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};