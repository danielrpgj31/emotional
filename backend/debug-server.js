const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// Basic middleware
app.use(cors());
app.use(express.json());

// Test routes
app.get('/test', (req, res) => {
  res.json({ message: 'Debug server working!' });
});

// Auth routes
app.post('/api/auth/register', (req, res) => {
  res.json({ message: 'Register endpoint' });
});

app.post('/api/auth/login', (req, res) => {
  res.json({ message: 'Login endpoint' });
});

// Emotions routes
app.get('/api/emotions', (req, res) => {
  res.json({ message: 'Get emotions endpoint' });
});

app.post('/api/emotions', (req, res) => {
  res.json({ message: 'Create emotion endpoint' });
});

// Self-knowledge routes
app.get('/api/selfknowledge', (req, res) => {
  res.json({ message: 'Get self-knowledge exercises endpoint' });
});

app.post('/api/selfknowledge', (req, res) => {
  res.json({ message: 'Create self-knowledge exercise endpoint' });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ message: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Debug server running on port ${PORT}`);
});

module.exports = app;