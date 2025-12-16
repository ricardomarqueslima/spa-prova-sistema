const { AuditLog } = require('../database/models');

// Middleware para verificar se o usuário está autenticado
const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }

  // Log de tentativa de acesso não autenticado
  AuditLog.create({
    action: 'unauthorized_access_attempt',
    resource: req.path,
    details: { method: req.method },
    ipAddress: req.ip,
    userAgent: req.get('user-agent'),
    success: false,
    errorMessage: 'Usuário não autenticado'
  }).catch(err => console.error('Erro ao criar log:', err));

  return res.status(401).json({
    success: false,
    message: 'Você precisa estar autenticado para acessar este recurso.'
  });
};

// Middleware para verificar se o usuário é admin
const isAdmin = (req, res, next) => {
  if (req.isAuthenticated() && req.user.role === 'admin') {
    return next();
  }

  // Log de tentativa de acesso não autorizado
  AuditLog.create({
    userId: req.user?.id,
    action: 'forbidden_access_attempt',
    resource: req.path,
    details: {
      method: req.method,
      userRole: req.user?.role
    },
    ipAddress: req.ip,
    userAgent: req.get('user-agent'),
    success: false,
    errorMessage: 'Usuário não é administrador'
  }).catch(err => console.error('Erro ao criar log:', err));

  return res.status(403).json({
    success: false,
    message: 'Você não tem permissão para acessar este recurso.'
  });
};

// Middleware para verificar se o usuário é estudante
const isStudent = (req, res, next) => {
  if (req.isAuthenticated() && (req.user.role === 'student' || req.user.role === 'admin')) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'Acesso restrito a estudantes.'
  });
};

module.exports = {
  isAuthenticated,
  isAdmin,
  isStudent
};
