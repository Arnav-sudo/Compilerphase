require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const mongoose = require('mongoose');

const analyzeRouter = require('./routes/analyze');
const historyRouter = require('./routes/history');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: '*' }));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/analyze', analyzeRouter);
app.use('/api/history', historyRouter);

app.get('/', (_, res) =>
  res.json({
    message: 'Compiler Phase Visualizer API is running.',
    db: global.DB_CONNECTED ? 'MongoDB' : 'In-Memory (MongoDB not found)',
  })
);

// ── Start server immediately, attempt MongoDB in background ───────────────────
app.listen(PORT, () =>
  console.log(`🚀  Server running on http://localhost:${PORT}`)
);

global.DB_CONNECTED = false;

mongoose
  .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 4000 })
  .then(() => {
    global.DB_CONNECTED = true;
    console.log('✅  MongoDB connected — history will be persisted.');
  })
  .catch((err) => {
    console.warn(`⚠️   MongoDB unavailable (${err.message})`);
    console.warn('     Running in IN-MEMORY mode — history resets on restart.');
  });
