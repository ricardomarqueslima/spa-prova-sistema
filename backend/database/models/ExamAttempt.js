const { DataTypes } = require('sequelize');
const sequelize = require('../config');
const User = require('./User');

const ExamAttempt = sequelize.define('ExamAttempt', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  },
  startTime: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  endTime: {
    type: DataTypes.DATE,
    allowNull: true
  },
  timeUsed: {
    type: DataTypes.INTEGER, // em segundos
    allowNull: true
  },
  answers: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: {}
  },
  questionOrder: {
    type: DataTypes.JSONB,
    allowNull: true,
    comment: 'Ordem das questões embaralhadas para este aluno'
  },
  score: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  totalQuestions: {
    type: DataTypes.INTEGER,
    defaultValue: 16
  },
  percentage: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('in_progress', 'completed', 'expired'),
    defaultValue: 'in_progress'
  },
  ipAddress: {
    type: DataTypes.STRING,
    allowNull: true
  },
  userAgent: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'exam_attempts',
  timestamps: true,
  indexes: [
    {
      fields: ['userId']
    },
    {
      fields: ['status']
    },
    {
      fields: ['createdAt']
    }
  ]
});

// Relacionamento
User.hasMany(ExamAttempt, { foreignKey: 'userId', as: 'examAttempts' });
ExamAttempt.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = ExamAttempt;
