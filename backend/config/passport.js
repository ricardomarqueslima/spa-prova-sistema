const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const { User, AuditLog } = require('../database/models');

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findByPk(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL,
  passReqToCallback: true
}, async (req, accessToken, refreshToken, profile, done) => {
  try {
    const email = profile.emails[0].value;
    const name = profile.displayName;
    const picture = profile.photos[0]?.value;
    const googleId = profile.id;

    // Verificar domínio permitido (opcional)
    const allowedDomain = process.env.ALLOWED_EMAIL_DOMAIN;
    if (allowedDomain && !email.endsWith(`@${allowedDomain}`) && !email.endsWith('@gmail.com')) {
      // Log de tentativa de acesso não autorizado
      await AuditLog.create({
        action: 'login_attempt_denied',
        resource: 'auth',
        details: { email, reason: 'domain_not_allowed' },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        success: false,
        errorMessage: `Domínio não autorizado: ${email}`
      });

      return done(null, false, {
        message: `Apenas emails do domínio ${allowedDomain} são permitidos.`
      });
    }

    // Buscar ou criar usuário
    let user = await User.findOne({ where: { email } });

    if (user) {
      // Atualizar informações do Google
      user.googleId = googleId;
      user.picture = picture;
      user.lastLogin = new Date();
      await user.save();
    } else {
      // Criar novo usuário
      user = await User.create({
        googleId,
        name,
        email,
        picture,
        role: 'student',
        isActive: true,
        lastLogin: new Date()
      });
    }

    // Verificar se usuário está ativo
    if (!user.isActive) {
      await AuditLog.create({
        userId: user.id,
        action: 'login_attempt_denied',
        resource: 'auth',
        details: { reason: 'user_inactive' },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        success: false,
        errorMessage: 'Usuário inativo'
      });

      return done(null, false, { message: 'Sua conta está inativa. Contate o administrador.' });
    }

    // Log de login bem-sucedido
    await AuditLog.create({
      userId: user.id,
      action: 'login',
      resource: 'auth',
      details: { method: 'google_oauth' },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      success: true
    });

    return done(null, user);

  } catch (error) {
    console.error('Erro na autenticação Google:', error);
    return done(error, null);
  }
}));

module.exports = passport;
