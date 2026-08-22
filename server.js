require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const waitlistRoutes = require('./routes/waitlist');
const contactRoutes = require('./routes/contact');

const app = express();

connectDB();

app.use(express.json({ limit: '10kb' }));

const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('CORS: This origin is not allowed'));
    }
  },
  methods: ['GET', 'POST'],
};

app.use(cors(corsOptions));

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Waitlist & Contact API running' });
});

app.use('/api/waitlist', waitlistRoutes);
app.use('/api/contact', contactRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

app.use((err, req, res, next) => {
  if (err.message && err.message.startsWith('CORS')) {
    return res.status(403).json({ success: false, error: err.message });
  }
  console.error(err);
  res.status(500).json({ success: false, error: 'An unexpected error occurred' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
