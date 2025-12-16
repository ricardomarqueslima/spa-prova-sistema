const { DataTypes } = require('sequelize');
const sequelize = require('../config');
const User = require('./User');

const AuditLog = sequelize.define('AuditLog', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: User,
      key: 'id'
    }
  },
  action: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Tipo de ação: login, logout, start_exam, submit_exam, view_results, etc.'
  },
  resource: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Recurso afetado: exam, user, admin_panel, etc.'
  },
  details: {
    type: DataTypes.JSONB,
    allowNull: true,
    comment: 'Detalhes adicionais sobre a ação'
  },
  ipAddress: {
    type: DataTypes.STRING,
    allowNull: true
  },
  userAgent: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  success: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  errorMessage: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'audit_logs',
  timestamps: true,
  updatedAt: false, // Logs não devem ser atualizados
  indexes: [
    {
      fields: ['userId']
    },
    {
      fields: ['action']
    },
    {
      fields: ['createdAt']
    },
    {
      fields: ['ipAddress']
    }
  ]
});

// Relacionamento
User.hasMany(AuditLog, { foreignKey: 'userId', as: 'auditLogs' });
AuditLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = AuditLog;
