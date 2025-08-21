require('reflect-metadata');
const container = require('../src/config/container');
const { TYPES } = require('../src/interfaces/types');

console.log('🔍 Validando container do Inversify...');

try {
  // Testar resolução de serviços
  const userService = container.get(TYPES.UserService);
  const emotionService = container.get(TYPES.EmotionService);
  
  console.log('✅ UserService resolvido:', userService.constructor.name);
  console.log('✅ EmotionService resolvido:', emotionService.constructor.name);
  
  // Verificar se são instâncias singleton
  const userService2 = container.get(TYPES.UserService);
  console.log('✅ Singleton funcionando:', userService === userService2);
  
  console.log('🎉 Container configurado corretamente!');
} catch (error) {
  console.error('❌ Erro no container:', error.message);
  process.exit(1);
}