const { validationResult } = require('express-validator');
const SelfKnowledge = require('../models/SelfKnowledge');

class SelfKnowledgeController {
  // Create new self-knowledge exercise
  async create(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Dados inválidos',
          errors: errors.array()
        });
      }

      const exerciseData = {
        ...req.body,
        userId: req.user._id
      };

      const exercise = new SelfKnowledge(exerciseData);
      await exercise.save();

      res.status(201).json({
        message: 'Exercício de autoconhecimento criado com sucesso',
        exercise
      });
    } catch (error) {
      console.error('Create exercise error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Get user exercises with filters
  async getExercises(req, res) {
    try {
      const {
        type,
        status,
        startDate,
        endDate,
        tags,
        page = 1,
        limit = 20,
        sortBy = 'createdAt',
        sortOrder = 'desc'
      } = req.query;

      const options = {
        type,
        status,
        startDate,
        endDate,
        tags: tags ? tags.split(',') : undefined,
        limit: parseInt(limit),
        skip: (parseInt(page) - 1) * parseInt(limit),
        sortBy,
        sortOrder: sortOrder === 'desc' ? -1 : 1
      };

      const exercises = await SelfKnowledge.getByUser(req.user._id, options);
      const total = await SelfKnowledge.countDocuments({ userId: req.user._id });

      res.json({
        exercises,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Get exercises error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Get exercise by ID
  async getExercise(req, res) {
    try {
      const { id } = req.params;
      
      const exercise = await SelfKnowledge.findOne({
        _id: id,
        userId: req.user._id
      });

      if (!exercise) {
        return res.status(404).json({
          message: 'Exercício não encontrado'
        });
      }

      res.json({ exercise });
    } catch (error) {
      console.error('Get exercise error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Update exercise
  async update(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Dados inválidos',
          errors: errors.array()
        });
      }

      const { id } = req.params;
      
      const exercise = await SelfKnowledge.findOne({
        _id: id,
        userId: req.user._id
      });

      if (!exercise) {
        return res.status(404).json({
          message: 'Exercício não encontrado'
        });
      }

      // Update allowed fields
      const allowedUpdates = [
        'type', 'title', 'description', 'questions', 'answers',
        'insights', 'tags', 'status', 'isPrivate', 'reflection',
        'goals', 'progress', 'completedAt'
      ];

      allowedUpdates.forEach(field => {
        if (req.body[field] !== undefined) {
          exercise[field] = req.body[field];
        }
      });

      // Update completion status
      if (req.body.status === 'completed' && !exercise.completedAt) {
        exercise.completedAt = new Date();
      }

      await exercise.save();

      res.json({
        message: 'Exercício atualizado com sucesso',
        exercise
      });
    } catch (error) {
      console.error('Update exercise error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Delete exercise
  async delete(req, res) {
    try {
      const { id } = req.params;
      
      const exercise = await SelfKnowledge.findOneAndDelete({
        _id: id,
        userId: req.user._id
      });

      if (!exercise) {
        return res.status(404).json({
          message: 'Exercício não encontrado'
        });
      }

      res.json({
        message: 'Exercício excluído com sucesso'
      });
    } catch (error) {
      console.error('Delete exercise error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Answer question in exercise
  async answerQuestion(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Dados inválidos',
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const { questionId, answer } = req.body;
      
      const exercise = await SelfKnowledge.findOne({
        _id: id,
        userId: req.user._id
      });

      if (!exercise) {
        return res.status(404).json({
          message: 'Exercício não encontrado'
        });
      }

      // Find and update the answer
      const answerIndex = exercise.answers.findIndex(a => a.questionId === questionId);
      
      if (answerIndex >= 0) {
        exercise.answers[answerIndex].answer = answer;
        exercise.answers[answerIndex].answeredAt = new Date();
      } else {
        exercise.answers.push({
          questionId,
          answer,
          answeredAt: new Date()
        });
      }

      // Check if all questions are answered
      const totalQuestions = exercise.questions.length;
      const answeredQuestions = exercise.answers.length;
      
      if (answeredQuestions === totalQuestions && exercise.status !== 'completed') {
        exercise.status = 'completed';
        exercise.completedAt = new Date();
      }

      await exercise.save();

      res.json({
        message: 'Resposta salva com sucesso',
        exercise
      });
    } catch (error) {
      console.error('Answer question error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Add insight to exercise
  async addInsight(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Dados inválidos',
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const { insight, category } = req.body;
      
      const exercise = await SelfKnowledge.findOne({
        _id: id,
        userId: req.user._id
      });

      if (!exercise) {
        return res.status(404).json({
          message: 'Exercício não encontrado'
        });
      }

      exercise.insights.push({
        insight,
        category: category || 'general',
        createdAt: new Date()
      });

      await exercise.save();

      res.json({
        message: 'Insight adicionado com sucesso',
        exercise
      });
    } catch (error) {
      console.error('Add insight error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Get exercise statistics
  async getStatistics(req, res) {
    try {
      const { period = 30 } = req.query;
      
      const statistics = await SelfKnowledge.getStatistics(req.user._id, parseInt(period));
      
      // Get recent exercises for trends
      const recentExercises = await SelfKnowledge.find({
        userId: req.user._id,
        createdAt: {
          $gte: new Date(Date.now() - parseInt(period) * 24 * 60 * 60 * 1000)
        }
      }).sort({ createdAt: -1 }).limit(10);

      // Calculate completion trends
      const completionTrends = recentExercises
        .filter(e => e.status === 'completed')
        .map(e => ({
          date: e.completedAt || e.createdAt,
          type: e.type,
          insightsCount: e.insights.length
        }));

      res.json({
        statistics,
        completionTrends,
        period: parseInt(period)
      });
    } catch (error) {
      console.error('Get statistics error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Get exercise templates
  async getTemplates(req, res) {
    try {
      const { type } = req.query;
      
      // Predefined exercise templates
      const templates = {
        reflection: [
          {
            id: 'daily-reflection',
            title: 'Reflexão Diária',
            description: 'Exercício de reflexão sobre o dia',
            questions: [
              { id: 'q1', text: 'Como me senti hoje?', type: 'text' },
              { id: 'q2', text: 'O que aprendi hoje?', type: 'text' },
              { id: 'q3', text: 'Pelo que sou grato hoje?', type: 'text' }
            ]
          },
          {
            id: 'weekly-reflection',
            title: 'Reflexão Semanal',
            description: 'Exercício de reflexão sobre a semana',
            questions: [
              { id: 'q1', text: 'Quais foram os principais desafios desta semana?', type: 'text' },
              { id: 'q2', text: 'Quais conquistas tive esta semana?', type: 'text' },
              { id: 'q3', text: 'O que gostaria de melhorar na próxima semana?', type: 'text' }
            ]
          }
        ],
        values: [
          {
            id: 'core-values',
            title: 'Valores Fundamentais',
            description: 'Identificação dos seus valores principais',
            questions: [
              { id: 'q1', text: 'Quais são os 5 valores mais importantes para você?', type: 'text' },
              { id: 'q2', text: 'Como esses valores se refletem em suas ações diárias?', type: 'text' },
              { id: 'q3', text: 'Quando você se sente mais alinhado com seus valores?', type: 'text' }
            ]
          }
        ],
        goals: [
          {
            id: 'goal-setting',
            title: 'Definição de Objetivos',
            description: 'Exercício para definir e planejar objetivos',
            questions: [
              { id: 'q1', text: 'Qual é o seu principal objetivo para os próximos 3 meses?', type: 'text' },
              { id: 'q2', text: 'Quais passos específicos você precisa tomar?', type: 'text' },
              { id: 'q3', text: 'Quais obstáculos você antecipa?', type: 'text' },
              { id: 'q4', text: 'Como você vai medir seu progresso?', type: 'text' }
            ]
          }
        ]
      };

      const result = type ? templates[type] || [] : templates;
      
      res.json({
        templates: result
      });
    } catch (error) {
      console.error('Get templates error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Search exercises
  async search(req, res) {
    try {
      const { q, page = 1, limit = 20 } = req.query;
      
      if (!q || q.trim() === '') {
        return res.status(400).json({
          message: 'Termo de busca é obrigatório'
        });
      }

      const searchRegex = new RegExp(q.trim(), 'i');
      
      const exercises = await SelfKnowledge.find({
        userId: req.user._id,
        $or: [
          { title: searchRegex },
          { description: searchRegex },
          { tags: { $in: [searchRegex] } },
          { 'insights.insight': searchRegex },
          { reflection: searchRegex }
        ]
      })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

      const total = await SelfKnowledge.countDocuments({
        userId: req.user._id,
        $or: [
          { title: searchRegex },
          { description: searchRegex },
          { tags: { $in: [searchRegex] } },
          { 'insights.insight': searchRegex },
          { reflection: searchRegex }
        ]
      });

      res.json({
        exercises,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        },
        query: q
      });
    } catch (error) {
      console.error('Search exercises error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }
}

module.exports = new SelfKnowledgeController();