require('dotenv').config();
require('express-async-errors');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
// Allowed frontend origins from CLIENT_URL (comma-separated). Normalised so that stray spaces,
// a missing "https://" or a trailing "/" in the env value don't break CORS.
const normalise = (u) => {
  u = u.trim().replace(/\/+$/, '');
  return /^https?:\/\//.test(u) ? u : `https://${u}`;
};
const allowedOrigins = (process.env.CLIENT_URL || '').split(',').filter((u) => u.trim()).map(normalise);
console.log('Allowed origins:', allowedOrigins.length ? allowedOrigins : 'all');

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow non-browser requests (no Origin), any origin if none configured, and listed origins
      if (!origin || !allowedOrigins.length || allowedOrigins.includes(origin)) return cb(null, true);
      cb(null, false);
    }
  })
);
app.use(express.json({ limit: '5mb' })); // images are sent as compressed data URLs

app.get('/', (_, res) => res.send('API running'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/posts', require('./routes/posts'));

// Catch-all error handler (async route errors reach it via express-async-errors)
app.use((err, req, res, next) => res.status(500).json({ message: err.message }));
process.on('unhandledRejection', (e) => console.error(e));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('Server started')))
  .catch((e) => { console.error('DB connection failed', e.message); process.exit(1); });
