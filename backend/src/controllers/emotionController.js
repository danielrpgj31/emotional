const { validationResult } = require('express-validator');
const Emotion = require('../models/Emotion');

class EmotionController {
  // Create new emotion entry
  async create(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          message: 'Dados inválidos',
          errors: errors.array()
        });
      }

      const emotionData = {
        ...req.body,
        userId: req.user._id
      };

      const emotion = new Emotion(emotionData);
      await emotion.save();

      res.status(201).json({
        message: 'Emoção registrada com sucesso',
        emotion
      });
    } catch (error) {
      console.error('Create emotion error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }

  // Get user emotions with filters
  async getEmotions(req, res) {
    try {
      const {
        type,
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
        startDate,
        endDate,
        tags: tags ? tags.split(',') : undefined,
        limit: parseInt(limit),
        skip: (parseInt(page) - 1) * parseInt(limit),
        sortBy,
        sortOrder: sortOrder === 'desc' ? -1 : 1
      };

      const emotions = await Emotion.getByUser(req.user._id, options);
      const total = await Emotion.countDocuments({ userId: req.user._id });

      res.json({
        emotions,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Get emotions error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Get emotion by ID
  async getEmotion(req, res) {
    try {
      const { id } = req.params;
      
      const emotion = await Emotion.findOne({
        _id: id,
        userId: req.user._id
      });

      if (!emotion) {
        return res.status(404).json({
          message: 'Emoção não encontrada'
        });
      }

      res.json({ emotion });
    } catch (error) {
      console.error('Get emotion error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Update emotion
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
      
      const emotion = await Emotion.findOne({
        _id: id,
        userId: req.user._id
      });

      if (!emotion) {
        return res.status(404).json({
          message: 'Emoção não encontrada'
        });
      }

      // Update allowed fields
      const allowedUpdates = [
        'type', 'name', 'observation', 'intensity', 'triggers',
        'context', 'physicalSensations', 'thoughts', 'copingStrategies',
        'tags', 'mood', 'isPrivate'
      ];

      allowedUpdates.forEach(field => {
        if (req.body[field] !== undefined) {
          emotion[field] = req.body[field];
        }
      });

      await emotion.save();

      res.json({
        message: 'Emoção atualizada com sucesso',
        emotion
      });
    } catch (error) {
      console.error('Update emotion error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Delete emotion
  async delete(req, res) {
    try {
      const { id } = req.params;
      
      const emotion = await Emotion.findOneAndDelete({
        _id: id,
        userId: req.user._id
      });

      if (!emotion) {
        return res.status(404).json({
          message: 'Emoção não encontrada'
        });
      }

      res.json({
        message: 'Emoção excluída com sucesso'
      });
    } catch (error) {
      console.error('Delete emotion error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Get emotion statistics
  async getStatistics(req, res) {
    try {
      const { period = 30 } = req.query;
      
      const statistics = await Emotion.getStatistics(req.user._id, parseInt(period));
      
      // Get recent emotions for trends
      const recentEmotions = await Emotion.find({
        userId: req.user._id,
        createdAt: {
          $gte: new Date(Date.now() - parseInt(period) * 24 * 60 * 60 * 1000)
        }
      }).sort({ createdAt: -1 }).limit(10);

      // Calculate mood trends
      const moodTrends = recentEmotions
        .filter(e => e.intensity)
        .map(e => ({
          date: e.createdAt,
          intensity: e.intensity,
          type: e.type
        }));

      res.json({
        statistics,
        moodTrends,
        period: parseInt(period)
      });
    } catch (error) {
      console.error('Get statistics error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Get popular tags
  async getTags(req, res) {
    try {
      const tags = await Emotion.aggregate([
        { $match: { userId: req.user._id } },
        { $unwind: '$tags' },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 20 }
      ]);

      res.json({
        tags: tags.map(t => ({ name: t._id, count: t.count }))
      });
    } catch (error) {
      console.error('Get tags error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }

  // Search emotions
  async search(req, res) {
    try {
      const { q, page = 1, limit = 20 } = req.query;
      
      if (!q || q.trim() === '') {
        return res.status(400).json({
          message: 'Termo de busca é obrigatório'
        });
      }

      const searchRegex = new RegExp(q.trim(), 'i');
      
      const emotions = await Emotion.find({
        userId: req.user._id,
        $or: [
          { name: searchRegex },
          { observation: searchRegex },
          { tags: { $in: [searchRegex] } },
          { 'context.situation': searchRegex },
          { thoughts: { $in: [searchRegex] } }
        ]
      })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

      const total = await Emotion.countDocuments({
        userId: req.user._id,
        $or: [
          { name: searchRegex },
          { observation: searchRegex },
          { tags: { $in: [searchRegex] } },
          { 'context.situation': searchRegex },
          { thoughts: { $in: [searchRegex] } }
        ]
      });

      res.json({
        emotions,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        },
        query: q
      });
    } catch (error) {
      console.error('Search emotions error:', error);
      res.status(500).json({
        message: 'Erro interno do servidor'
      });
    }
  }
}

module.exports = new EmotionController();