const express = require('express');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Basic middleware
app.use(express.json());

// Test route
app.get('/test', (req, res) => {
  res.json({ message: 'Simple server is working!' });
});

// Simple auth routes without validation or controllers
app.post('/api/auth/register', (req, res) => {
  res.json({ message: 'Register endpoint working' });
});

app.post('/api/auth/login', (req, res) => {
  res.json({ message: 'Login endpoint working' });
});

// Simple emotion routes
app.get('/api/emotions', (req, res) => {
  res.json({ message: 'Emotions endpoint working' });
});

// Simple self-knowledge routes
app.get('/api/selfknowledge', (req, res) => {
  res.json({ message: 'Self-knowledge endpoint working' });
});

app.listen(PORT, () => {
  console.log(`Simple server running on port ${PORT}`);
});

module.exports = app;