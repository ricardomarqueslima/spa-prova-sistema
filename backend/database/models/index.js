const sequelize = require('../config');
const User = require('./User');
const ExamAttempt = require('./ExamAttempt');
const AuditLog = require('./AuditLog');

const models = {
  User,
  ExamAttempt,
  AuditLog
};

// Sincronizar todos os modelos com o banco de dados
const syncDatabase = async (options = {}) => {
  try {
    await sequelize.sync(options);
    console.log('✓ Banco de dados sincronizado com sucesso!');
  } catch (error) {
    console.error('✗ Erro ao sincronizar banco de dados:', error);
    throw error;
  }
};

module.exports = {
  sequelize,
  syncDatabase,
  ...models
};
