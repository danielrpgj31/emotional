class IEmotionService {
  async createEmotion(emotionData) {
    throw new Error('Method createEmotion must be implemented');
  }

  async getEmotionsByUser(userId, filters = {}) {
    throw new Error('Method getEmotionsByUser must be implemented');
  }

  async getEmotionById(id) {
    throw new Error('Method getEmotionById must be implemented');
  }

  async updateEmotion(id, updateData) {
    throw new Error('Method updateEmotion must be implemented');
  }

  async deleteEmotion(id) {
    throw new Error('Method deleteEmotion must be implemented');
  }

  async getEmotionStats(userId, period) {
    throw new Error('Method getEmotionStats must be implemented');
  }
}

module.exports = IEmotionService;