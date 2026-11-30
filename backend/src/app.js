const express = require('express');
const mongoose = require('mongoose');
const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const userRoutes = require('./routes/users');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

// A disposable read/write probe is available locally and in development only.
if (process.env.NODE_ENV !== 'production') {
  app.get('/api/test/db', async (req, res, next) => {
    const collection = mongoose.connection.db.collection('connection_checks');
    const marker = { checkedAt: new Date(), marker: 'communityhub-api' };
    try {
      const result = await collection.insertOne(marker);
      const found = await collection.findOne({ _id: result.insertedId });
      await collection.deleteOne({ _id: result.insertedId });
      return res.json({ read: Boolean(found), write: Boolean(result.acknowledged) });
    } catch (error) {
      return next(error);
    }
  });
}

app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/users', userRoutes);

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

app.use((error, req, res, next) => {
  console.error(error);
  if (error.name === 'CastError') return res.status(400).json({ error: 'Invalid ID' });
  return res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
