exports.errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  
  // Handle multer errors
  if (err.name === 'MulterError') {
    return res.status(400).json({ 
      error: 'File upload error',
      message: err.message 
    });
  }
  
  res.status(500).json({ 
    error: 'Terjadi kesalahan server',
    message: err.message 
  });
};