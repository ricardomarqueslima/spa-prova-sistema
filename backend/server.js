require('dotenv').config();
const express = require('express');
const session = require('express-session');
const passport = require('./config/passport');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const { sequelize } = require('./database/models');

// Importar rotas
const authRoutes = require('./routes/auth');
const examRoutes = require('./routes/exam');
const adminRoutes = require('./routes/admin');

// Inicializar app
const app = express();
const PORT = process.env.PORT || 3000;

// ============ MIDDLEWARES DE SEGURANÇA ============
app.use(helmet({
  contentSecurityPolicy: false // Desabilitar CSP para permitir Google OAuth
}));

// CORS - Permitir apenas o frontend
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:8080',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ============ SESSÃO E AUTENTICAÇÃO ============
app.use(session({
  secret: process.env.SESSION_SECRET || 'sua_chave_secreta_muito_segura',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production', // HTTPS em produção
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 horas
  }
}));

app.use(passport.initialize());
app.use(passport.session());

// ============ ROTAS ============
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API do Sistema de Provas SPA',
    version: '1.0.0',
    endpoints: {
      auth: '/auth',
      exam: '/api/exam',
      admin: '/api/admin'
    }
  });
});

// Health check
app.get('/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({
      success: true,
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 'unhealthy',
      database: 'disconnected',
      error: error.message
    });
  }
});

// Rotas de autenticação
app.use('/auth', authRoutes);

// Rotas de prova
app.use('/api/exam', examRoutes);

// Rotas administrativas
app.use('/api/admin', adminRoutes);

// Rota 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Rota não encontrada'
  });
});

// Handler de erros global
app.use((error, req, res, next) => {
  console.error('Erro não tratado:', error);

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Erro interno do servidor';

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// ============ INICIALIZAR SERVIDOR ============
async function startServer() {
  try {
    // Testar conexão com banco
    await sequelize.authenticate();
    console.log('✓ Conexão com banco de dados estabelecida');

    // Sincronizar modelos
    await sequelize.sync({ alter: false });
    console.log('✓ Modelos sincronizados');

    // Iniciar servidor
    app.listen(PORT, () => {
      console.log('\n' + '='.repeat(50));
      console.log('🚀 Servidor SPA Prova iniciado com sucesso!');
      console.log('='.repeat(50));
      console.log(`📍 URL: http://localhost:${PORT}`);
      console.log(`🌍 Ambiente: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📊 Banco: ${process.env.DB_NAME || 'spa_prova'}`);
      console.log('='.repeat(50) + '\n');
    });

  } catch (error) {
    console.error('❌ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
}

// Tratamento de sinais de encerramento
process.on('SIGTERM', async () => {
  console.log('\n🛑 Recebido SIGTERM. Encerrando graciosamente...');
  await sequelize.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('\n🛑 Recebido SIGINT. Encerrando graciosamente...');
  await sequelize.close();
  process.exit(0);
});

// Iniciar
startServer();

module.exports = app;
