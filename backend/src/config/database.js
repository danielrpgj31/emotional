const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Verificar se MONGODB_URI está definida
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI environment variable is not defined');
    }

    const mongoUri = process.env.MONGODB_URI;
    console.log('Connecting to external MongoDB instance...');

    const conn = await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      // Configurações adicionais para conexões externas
      serverSelectionTimeoutMS: 5000, // Timeout após 5s
      socketTimeoutMS: 45000, // Fechar sockets após 45s de inatividade
      maxPoolSize: 10, // Manter até 10 conexões de socket
      bufferMaxEntries: 0, // Desabilitar mongoose buffering
      bufferCommands: false, // Desabilitar mongoose buffering
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database: ${conn.connection.name}`);
  } catch (error) {
    console.error('Database connection error:', error.message);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  } catch (error) {
    console.error('Error disconnecting from database:', error);
  }
};

// Eventos de conexão
mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await disconnectDB();
  process.exit(0);
});

module.exports = {
  connectDB,
  disconnectDB
};