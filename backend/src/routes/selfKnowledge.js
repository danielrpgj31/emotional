const express = require('express');
const { body, param, query } = require('express-validator');
const router = express.Router();
const selfKnowledgeController = require('../controllers/selfKnowledgeController');
const { authenticateToken } = require('../middleware/auth');

// Apply authentication to all routes
router.use(authenticateToken);

// Validation rules
const createExerciseValidation = [
  body('type')
    .isIn(['reflection', 'values', 'goals', 'habits', 'relationships'])
    .withMessage('Tipo deve ser: reflection, values, goals, habits ou relationships'),
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Título é obrigatório e deve ter no máximo 200 caracteres'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Descrição deve ter no máximo 1000 caracteres'),
  body('questions')
    .optional()
    .isArray()
    .withMessage('Perguntas devem ser um array'),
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

const updateExerciseValidation = [
  param('id')
    .isMongoId()
    .withMessage('ID inválido'),
  body('type')
    .optional()
    .isIn(['reflection', 'values', 'goals', 'habits', 'relationships'])
    .withMessage('Tipo deve ser: reflection, values, goals, habits ou relationships'),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Título deve ter no máximo 200 caracteres'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Descrição deve ter no máximo 1000 caracteres'),
  body('status')
    .optional()
    .isIn(['draft', 'in_progress', 'completed'])
    .withMessage('Status deve ser: draft, in_progress ou completed')
];

const answerQuestionValidation = [
  param('id')
    .isMongoId()
    .withMessage('ID inválido'),
  body('questionId')
    .trim()
    .isLength({ min: 1 })
    .withMessage('ID da pergunta é obrigatório'),
  body('answer')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Resposta é obrigatória e deve ter no máximo 2000 caracteres')
];

const addInsightValidation = [
  param('id')
    .isMongoId()
    .withMessage('ID inválido'),
  body('insight')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Insight é obrigatório e deve ter no máximo 1000 caracteres'),
  body('category')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Categoria deve ter no máximo 50 caracteres')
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
router.post('/', createExerciseValidation, selfKnowledgeController.create);
router.get('/', selfKnowledgeController.getExercises);
router.get('/statistics', selfKnowledgeController.getStatistics);
router.get('/templates', selfKnowledgeController.getTemplates);
router.post('/:id/answer', answerQuestionValidation, selfKnowledgeController.answerQuestion);
router.post('/:id/insight', addInsightValidation, selfKnowledgeController.addInsight);
router.get('/search', searchValidation, selfKnowledgeController.search);
router.get('/:id', idValidation, selfKnowledgeController.getExercise);
router.put('/:id', updateExerciseValidation, selfKnowledgeController.update);
router.delete('/:id', idValidation, selfKnowledgeController.delete);

module.exports = router;