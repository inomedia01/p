const bcrypt = require('bcrypt');

exports.login = async (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Username dan password wajib diisi' });
  }
  
  if (username !== 'Administrator') {
    return res.status(401).json({ error: 'Kredensial tidak valid' });
  }
  
  const validPassword = await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH);
  if (!validPassword) {
    return res.status(401).json({ error: 'Kredensial tidak valid' });
  }
  
  req.session.loggedIn = true;
  res.json({ success: true });
};

exports.logout = (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error('Error destroying session:', err);
      return res.status(500).json({ error: 'Gagal logout' });
    }
    res.json({ success: true });
  });
};