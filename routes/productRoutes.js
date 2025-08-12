const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const authMiddleware = require('../middlewares/authMiddleware');
const upload = require('../utils/fileUpload');

router.get('/', productController.getAllProducts);
router.get('/categories', productController.getCategories);
router.post('/', 
  authMiddleware.requireLogin, 
  upload.fields([{ name: 'image', maxCount: 1 }, { name: 'images', maxCount: 10 }]),
  productController.createProduct
);
router.put('/:id', 
  authMiddleware.requireLogin, 
  upload.fields([{ name: 'image', maxCount: 1 }, { name: 'images', maxCount: 10 }]),
  productController.updateProduct
);
router.delete('/:id', authMiddleware.requireLogin, productController.deleteProduct);

module.exports = router;