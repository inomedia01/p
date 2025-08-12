const Message = require('../models/Message');

exports.createMessage = async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;
    
    // Validasi input
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Nama, email, dan pesan wajib diisi' });
    }
    
    if (name.length > 100) {
      return res.status(400).json({ error: 'Nama terlalu panjang (maksimal 100 karakter)' });
    }
    
    const emailRegex = /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Format email tidak valid' });
    }
    
    if (phone && !/^[0-9+]{10,15}$/.test(phone)) {
      return res.status(400).json({ error: 'Nomor telepon tidak valid (10-15 digit angka)' });
    }
    
    if (message.length > 1000) {
      return res.status(400).json({ error: 'Pesan terlalu panjang (maksimal 1000 karakter)' });
    }
    
    // Buat pesan baru
    const newMessage = new Message({ 
      name, 
      email, 
      phone: phone || null, 
      message 
    });
    
    await newMessage.save();
    
    res.status(201).json(newMessage);
  } catch (err) {
    console.error('Error creating message:', err);
    res.status(500).json({ 
      error: 'Server error',
      details: err.message 
    });
  }
};

exports.getAllMessages = async (req, res) => {
  try {
    // Hapus paginasi dan filter untuk kompatibilitas dengan frontend
    const messages = await Message.find().sort({ createdAt: -1 });
    
    res.json(messages);
  } catch (err) {
    console.error('Error fetching messages:', err);
    res.status(500).json({ 
      error: 'Server error',
      details: err.message 
    });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    
    const message = await Message.findByIdAndUpdate(
      id,
      { 
        read: true,
        readAt: new Date()
      },
      { new: true, runValidators: true }
    );
    
    if (!message) {
      return res.status(404).json({ error: 'Pesan tidak ditemukan' });
    }
    
    res.json(message);
  } catch (err) {
    console.error('Error marking message as read:', err);
    res.status(500).json({ 
      error: 'Server error',
      details: err.message 
    });
  }
};

exports.deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    
    const message = await Message.findByIdAndDelete(id);
    
    if (!message) {
      return res.status(404).json({ error: 'Pesan tidak ditemukan' });
    }
    
    res.json(message);
  } catch (err) {
    console.error('Error deleting message:', err);
    res.status(500).json({ 
      error: 'Server error',
      details: err.message 
    });
  }
};

exports.getMessageStats = async (req, res) => {
  try {
    const totalMessages = await Message.countDocuments();
    const unreadMessages = await Message.countDocuments({ read: false });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const messagesToday = await Message.countDocuments({
      createdAt: { $gte: today }
    });
    
    res.json({
      total: totalMessages,
      unread: unreadMessages,
      today: messagesToday
    });
  } catch (err) {
    console.error('Error getting message stats:', err);
    res.status(500).json({ 
      error: 'Server error',
      details: err.message 
    });
  }
};