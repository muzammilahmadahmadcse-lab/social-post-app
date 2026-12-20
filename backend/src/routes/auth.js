const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const sign = (u) =>
  jwt.sign({ id: u._id, username: u.username }, process.env.JWT_SECRET, { expiresIn: '7d' });
const payload = (u) => ({ token: sign(u), user: { id: u._id, username: u.username, email: u.email } });

router.post('/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).json({ message: 'All fields are required' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    if (await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] }))
      return res.status(409).json({ message: 'Username or email already in use' });
    const user = await User.create({ username, email, password: await bcrypt.hash(password, 10) });
    res.status(201).json(payload(user));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || '').toLowerCase() });
  if (!user || !(await bcrypt.compare(password || '', user.password)))
    return res.status(401).json({ message: 'Invalid email or password' });
  res.json(payload(user));
});

module.exports = router;
