require('dotenv').config();
require('express-async-errors');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors({ origin: (process.env.CLIENT_URL || '*').split(',') }));
app.use(express.json({ limit: '5mb' })); // images are sent as compressed data URLs

app.get('/', (_, res) => res.send('API running'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/posts', require('./routes/posts'));

// Catch-all error handler (also covers async errors on Express 4 via unhandled rejections guard below)
app.use((err, req, res, next) => res.status(500).json({ message: err.message }));
process.on('unhandledRejection', (e) => console.error(e));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('Server started')))
  .catch((e) => { console.error('DB connection failed', e.message); process.exit(1); });
