const mongoose = require('mongoose');

const emotionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'ID do usuário é obrigatório']
  },
  type: {
    type: String,
    required: [true, 'Tipo é obrigatório'],
    enum: ['Emoção', 'Desejo'],
    default: 'Emoção'
  },
  name: {
    type: String,
    required: [true, 'Nome da emoção é obrigatório'],
    trim: true,
    maxlength: [100, 'Nome deve ter no máximo 100 caracteres']
  },
  observation: {
    type: String,
    trim: true,
    maxlength: [1000, 'Observação deve ter no máximo 1000 caracteres']
  },
  intensity: {
    type: Number,
    min: [1, 'Intensidade deve ser entre 1 e 10'],
    max: [10, 'Intensidade deve ser entre 1 e 10']
  },
  triggers: [{
    type: String,
    trim: true
  }],
  context: {
    location: String,
    situation: String,
    peopleInvolved: [String],
    timeOfDay: {
      type: String,
      enum: ['manhã', 'tarde', 'noite', 'madrugada']
    }
  },
  physicalSensations: [{
    type: String,
    trim: true
  }],
  thoughts: [{
    type: String,
    trim: true
  }],
  copingStrategies: [{
    strategy: String,
    effectiveness: {
      type: Number,
      min: 1,
      max: 5
    }
  }],
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  mood: {
    before: {
      type: Number,
      min: 1,
      max: 10
    },
    after: {
      type: Number,
      min: 1,
      max: 10
    }
  },
  isPrivate: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update updatedAt before saving
emotionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for better query performance
emotionSchema.index({ userId: 1, createdAt: -1 });
emotionSchema.index({ userId: 1, type: 1 });
emotionSchema.index({ userId: 1, tags: 1 });

// Virtual for emotion age
emotionSchema.virtual('age').get(function() {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24)); // days
});

// Static method to get emotions by user
emotionSchema.statics.getByUser = function(userId, options = {}) {
  const {
    type,
    startDate,
    endDate,
    tags,
    limit = 50,
    skip = 0,
    sortBy = 'createdAt',
    sortOrder = -1
  } = options;

  let query = { userId };

  if (type) query.type = type;
  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }
  if (tags && tags.length > 0) {
    query.tags = { $in: tags };
  }

  return this.find(query)
    .sort({ [sortBy]: sortOrder })
    .limit(limit)
    .skip(skip)
    .populate('userId', 'name email');
};

// Static method to get emotion statistics
emotionSchema.statics.getStatistics = function(userId, period = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - period);

  return this.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        createdAt: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        avgIntensity: { $avg: '$intensity' },
        mostCommonTags: { $push: '$tags' }
      }
    }
  ]);
};

module.exports = mongoose.model('Emotion', emotionSchema);