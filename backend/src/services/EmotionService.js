const IEmotionService = require('../interfaces/IEmotionService');
const Emotion = require('../models/Emotion');

class EmotionService extends IEmotionService {
  async createEmotion(emotionData) {
    try {
      const emotion = new Emotion(emotionData);
      await emotion.save();
      return emotion;
    } catch (error) {
      throw new Error(`Erro ao criar emoção: ${error.message}`);
    }
  }

  async getEmotionsByUser(userId, filters = {}) {
    try {
      const query = { userId, ...filters };
      
      // Aplicar filtros de data se fornecidos
      if (filters.startDate || filters.endDate) {
        query.createdAt = {};
        if (filters.startDate) {
          query.createdAt.$gte = new Date(filters.startDate);
        }
        if (filters.endDate) {
          query.createdAt.$lte = new Date(filters.endDate);
        }
      }

      return await Emotion.find(query)
        .sort({ createdAt: -1 })
        .limit(filters.limit || 50);
    } catch (error) {
      throw new Error(`Erro ao buscar emoções: ${error.message}`);
    }
  }

  async getEmotionById(id) {
    try {
      const emotion = await Emotion.findById(id);
      if (!emotion) {
        throw new Error('Emoção não encontrada');
      }
      return emotion;
    } catch (error) {
      throw new Error(`Erro ao buscar emoção: ${error.message}`);
    }
  }

  async updateEmotion(id, updateData) {
    try {
      const emotion = await Emotion.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );
      
      if (!emotion) {
        throw new Error('Emoção não encontrada');
      }
      
      return emotion;
    } catch (error) {
      throw new Error(`Erro ao atualizar emoção: ${error.message}`);
    }
  }

  async deleteEmotion(id) {
    try {
      const emotion = await Emotion.findByIdAndDelete(id);
      if (!emotion) {
        throw new Error('Emoção não encontrada');
      }
      return emotion;
    } catch (error) {
      throw new Error(`Erro ao deletar emoção: ${error.message}`);
    }
  }

  async getEmotionStats(userId, period = '30d') {
    try {
      const startDate = new Date();
      
      // Calcular data de início baseada no período
      switch (period) {
        case '7d':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(startDate.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(startDate.getDate() - 90);
          break;
        default:
          startDate.setDate(startDate.getDate() - 30);
      }

      const stats = await Emotion.aggregate([
        {
          $match: {
            userId: userId,
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: '$emotion',
            count: { $sum: 1 },
            avgIntensity: { $avg: '$intensity' }
          }
        },
        {
          $sort: { count: -1 }
        }
      ]);

      return stats;
    } catch (error) {
      throw new Error(`Erro ao obter estatísticas: ${error.message}`);
    }
  }
}

module.exports = EmotionService;