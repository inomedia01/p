require('dotenv').config();
const express = require('express');
const session = require('express-session');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const messageRoutes = require('./routes/messageRoutes');
const { errorHandler } = require('./middlewares/errorMiddleware');
const categoryRoutes = require('./routes/categoryRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const noteRoutes = require('./routes/noteRoutes');

const app = express();
const port = process.env.PORT || 3000;

connectDB();

// Middleware
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: true, 
  saveUninitialized: true, 
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000,
    sameSite: 'lax' 
  }
}));

// File statis
app.use(express.static(path.join(__dirname, 'public')));
// Tambahkan route untuk file uploads
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/notes', noteRoutes);

// Proteksi halaman admin
app.get('/admin.html', (req, res, next) => {
  if (!req.session.loggedIn) {
    return res.redirect('/login.html');
  }
  next();
});

// Error handling middleware
app.use(errorHandler);


const fs = require('fs');
const uploadDir = path.join(__dirname, 'public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('Folder uploads created');
}

app.listen(port, () => {
  console.log(`Server berjalan di http://localhost:${port}`);
});