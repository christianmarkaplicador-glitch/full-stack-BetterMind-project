const express = require('express');
const path = require('path');
const articleRoutes = require('./routes/articleRoutes');
const authRoutes = require('./routes/authRoutes');
const moodRoutes = require('./routes/moodRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandlers');

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'mind-matters-api' });
});

app.use('/api/articles', articleRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/moods', moodRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
