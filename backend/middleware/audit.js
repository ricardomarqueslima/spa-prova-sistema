const { AuditLog } = require('../database/models');

// Middleware para criar logs de auditoria automaticamente
const auditMiddleware = (action, resource) => {
  return async (req, res, next) => {
    // Interceptar o res.json para capturar sucesso/erro
    const originalJson = res.json.bind(res);

    res.json = function(data) {
      // Criar log de auditoria
      const success = res.statusCode >= 200 && res.statusCode < 300;

      AuditLog.create({
        userId: req.user?.id || null,
        action,
        resource,
        details: {
          method: req.method,
          path: req.path,
          body: req.body,
          query: req.query,
          params: req.params
        },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        success,
        errorMessage: success ? null : (data.message || 'Erro desconhecido')
      }).catch(err => console.error('Erro ao criar log de auditoria:', err));

      return originalJson(data);
    };

    next();
  };
};

// Função auxiliar para criar logs manualmente
const createAuditLog = async (userId, action, resource, details, req, success = true, errorMessage = null) => {
  try {
    await AuditLog.create({
      userId,
      action,
      resource,
      details,
      ipAddress: req?.ip,
      userAgent: req?.get('user-agent'),
      success,
      errorMessage
    });
  } catch (error) {
    console.error('Erro ao criar log de auditoria:', error);
  }
};

module.exports = {
  auditMiddleware,
  createAuditLog
};
