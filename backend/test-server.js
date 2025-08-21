const express = require('express');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Basic middleware
app.use(express.json());

// Test route
app.get('/test', (req, res) => {
  res.json({ message: 'Server is working!' });
});

// Try to load routes one by one
try {
  console.log('Loading auth routes...');
  const authRoutes = require('./src/routes/auth');
  app.use('/api/auth', authRoutes);
  console.log('Auth routes loaded successfully');
} catch (error) {
  console.error('Error loading auth routes:', error.message);
}

try {
  console.log('Loading emotion routes...');
  const emotionRoutes = require('./src/routes/emotions');
  app.use('/api/emotions', emotionRoutes);
  console.log('Emotion routes loaded successfully');
} catch (error) {
  console.error('Error loading emotion routes:', error.message);
}

try {
  console.log('Loading self-knowledge routes...');
  const selfKnowledgeRoutes = require('./src/routes/selfKnowledge');
  app.use('/api/selfknowledge', selfKnowledgeRoutes);
  console.log('Self-knowledge routes loaded successfully');
} catch (error) {
  console.error('Error loading self-knowledge routes:', error.message);
}

app.listen(PORT, () => {
  console.log(`Test server running on port ${PORT}`);
});

module.exports = app;