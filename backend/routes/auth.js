const express = require('express');
const router = express.Router();
const passport = require('../config/passport');
const { createAuditLog } = require('../middleware/audit');

// Rota para iniciar autenticação Google
router.get('/google',
  passport.authenticate('google', {
    scope: ['profile', 'email']
  })
);

// Callback do Google OAuth
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: '/login-failed' }),
  (req, res) => {
    // Redirecionar para o frontend com sucesso
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:8080';
    res.redirect(`${frontendUrl}/exam.html?auth=success`);
  }
);

// Rota para verificar status de autenticação
router.get('/status', (req, res) => {
  if (req.isAuthenticated()) {
    return res.json({
      success: true,
      authenticated: true,
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        picture: req.user.picture,
        role: req.user.role
      }
    });
  }

  return res.json({
    success: true,
    authenticated: false,
    user: null
  });
});

// Rota de logout
router.post('/logout', async (req, res) => {
  if (req.user) {
    await createAuditLog(
      req.user.id,
      'logout',
      'auth',
      { method: 'manual' },
      req,
      true
    );
  }

  req.logout((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Erro ao fazer logout'
      });
    }

    req.session.destroy();
    res.json({
      success: true,
      message: 'Logout realizado com sucesso'
    });
  });
});

// Rota para obter informações do usuário atual
router.get('/me', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({
      success: false,
      message: 'Não autenticado'
    });
  }

  res.json({
    success: true,
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      picture: req.user.picture,
      role: req.user.role,
      lastLogin: req.user.lastLogin
    }
  });
});

module.exports = router;
