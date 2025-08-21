require('reflect-metadata');
const { Container, decorate, injectable } = require('inversify');
const { TYPES } = require('../interfaces/types');

// Importar interfaces e serviços
const IUserService = require('../interfaces/IUserService');
const IEmotionService = require('../interfaces/IEmotionService');
const UserService = require('../services/UserService');
const EmotionService = require('../services/EmotionService');
const AuthController = require('../controllers/authController');

// Decorar classes como injetáveis (sintaxe sem decorators)
decorate(injectable(), UserService);
decorate(injectable(), EmotionService);
decorate(injectable(), AuthController);

const container = new Container();

// Configurar bindings
container.bind(TYPES.UserService).to(UserService).inSingletonScope();
container.bind(TYPES.EmotionService).to(EmotionService).inSingletonScope();
container.bind(TYPES.AuthController).to(AuthController).inSingletonScope();

console.log('✅ Container do Inversify inicializado com sucesso');
console.log('📦 Serviços registrados:', Object.keys(TYPES));

module.exports = container;