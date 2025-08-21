const express = require('express');
const { body, param, query } = require('express-validator');
const router = express.Router();
const emotionController = require('../controllers/emotionController');
const { authenticateToken } = require('../middleware/auth');

// Apply authentication to all routes
router.use(authenticateToken);

// Validation rules
const createEmotionValidation = [
  body('type')
    .isIn(['Emoção', 'Desejo'])
    .withMessage('Tipo deve ser: positive, negative ou neutral'),
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Nome é obrigatório e deve ter no máximo 100 caracteres'),
  body('intensity')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Intensidade deve ser um número entre 1 e 10'),
  body('observation')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Observação deve ter no máximo 1000 caracteres'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags devem ser um array'),
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Cada tag deve ter entre 1 e 50 caracteres')
];

const updateEmotionValidation = [
  param('id')
    .isMongoId()
    .withMessage('ID inválido'),
  body('type')
    .optional()
    .isIn(['positive', 'negative', 'neutral'])
    .withMessage('Tipo deve ser: positive, negative ou neutral'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Nome deve ter no máximo 100 caracteres'),
  body('intensity')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Intensidade deve ser um número entre 1 e 10'),
  body('observation')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Observação deve ter no máximo 1000 caracteres')
];

const idValidation = [
  param('id')
    .isMongoId()
    .withMessage('ID inválido')
];

const searchValidation = [
  query('q')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Termo de busca é obrigatório')
];

// Routes
router.post('/', createEmotionValidation, emotionController.create);
router.get('/', emotionController.getEmotions);
router.get('/statistics', emotionController.getStatistics);
router.get('/tags', emotionController.getTags);
router.get('/search', searchValidation, emotionController.search);
router.get('/:id', idValidation, emotionController.getEmotion);
router.put('/:id', updateEmotionValidation, emotionController.update);
router.delete('/:id', idValidation, emotionController.delete);

module.exports = router;