const mongoose = require('mongoose');

const selfKnowledgeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'ID do usuário é obrigatório']
  },
  exerciseType: {
    type: String,
    required: [true, 'Tipo de exercício é obrigatório'],
    enum: [
      'valores_pessoais',
      'pontos_fortes',
      'areas_crescimento',
      'objetivos_vida',
      'reflexao_diaria',
      'gratidao',
      'mindfulness',
      'autocompaixao',
      'relacionamentos',
      'proposito_vida'
    ]
  },
  title: {
    type: String,
    required: [true, 'Título é obrigatório'],
    trim: true,
    maxlength: [200, 'Título deve ter no máximo 200 caracteres']
  },
  questions: [{
    question: {
      type: String,
      required: true,
      trim: true
    },
    answer: {
      type: String,
      trim: true,
      maxlength: [2000, 'Resposta deve ter no máximo 2000 caracteres']
    },
    answeredAt: Date
  }],
  reflection: {
    type: String,
    trim: true,
    maxlength: [3000, 'Reflexão deve ter no máximo 3000 caracteres']
  },
  insights: [{
    insight: {
      type: String,
      trim: true,
      maxlength: [500, 'Insight deve ter no máximo 500 caracteres']
    },
    importance: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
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
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  isCompleted: {
    type: Boolean,
    default: false
  },
  completedAt: Date,
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  timeSpent: {
    type: Number, // in minutes
    min: 0
  },
  isPrivate: {
    type: Boolean,
    default: true
  },
  reminders: {
    enabled: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      default: 'weekly'
    },
    nextReminder: Date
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

// Update updatedAt and progress before saving
selfKnowledgeSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  
  // Calculate progress based on answered questions
  if (this.questions && this.questions.length > 0) {
    const answeredQuestions = this.questions.filter(q => q.answer && q.answer.trim() !== '');
    this.progress = Math.round((answeredQuestions.length / this.questions.length) * 100);
    
    // Mark as completed if all questions are answered and reflection is provided
    if (this.progress === 100 && this.reflection && this.reflection.trim() !== '') {
      this.isCompleted = true;
      if (!this.completedAt) {
        this.completedAt = Date.now();
      }
    }
  }
  
  next();
});

// Index for better query performance
selfKnowledgeSchema.index({ userId: 1, createdAt: -1 });
selfKnowledgeSchema.index({ userId: 1, exerciseType: 1 });
selfKnowledgeSchema.index({ userId: 1, isCompleted: 1 });

// Virtual for exercise age
selfKnowledgeSchema.virtual('age').get(function() {
  return Math.floor((Date.now() - this.createdAt) / (1000 * 60 * 60 * 24)); // days
});

// Static method to get exercises by user
selfKnowledgeSchema.statics.getByUser = function(userId, options = {}) {
  const {
    exerciseType,
    isCompleted,
    startDate,
    endDate,
    tags,
    limit = 20,
    skip = 0,
    sortBy = 'createdAt',
    sortOrder = -1
  } = options;

  let query = { userId };

  if (exerciseType) query.exerciseType = exerciseType;
  if (typeof isCompleted === 'boolean') query.isCompleted = isCompleted;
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

// Static method to get exercise statistics
selfKnowledgeSchema.statics.getStatistics = function(userId, period = 30) {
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
        _id: '$exerciseType',
        count: { $sum: 1 },
        completed: {
          $sum: { $cond: ['$isCompleted', 1, 0] }
        },
        avgProgress: { $avg: '$progress' },
        totalTimeSpent: { $sum: '$timeSpent' }
      }
    }
  ]);
};

// Method to add insight
selfKnowledgeSchema.methods.addInsight = function(insightText, importance = 3) {
  this.insights.push({
    insight: insightText,
    importance: importance
  });
  return this.save();
};

// Method to answer question
selfKnowledgeSchema.methods.answerQuestion = function(questionIndex, answer) {
  if (this.questions[questionIndex]) {
    this.questions[questionIndex].answer = answer;
    this.questions[questionIndex].answeredAt = Date.now();
    return this.save();
  }
  throw new Error('Question not found');
};

module.exports = mongoose.model('SelfKnowledge', selfKnowledgeSchema);