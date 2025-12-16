const express = require('express');
const router = express.Router();
const { ExamAttempt, User, AuditLog } = require('../database/models');
const { isAuthenticated, isAdmin } = require('../middleware/auth');
const { auditMiddleware } = require('../middleware/audit');
const { Op } = require('sequelize');

// Obter estatísticas gerais
router.get('/stats', isAuthenticated, isAdmin, auditMiddleware('view_stats', 'admin'), async (req, res) => {
  try {
    const totalStudents = await ExamAttempt.count({
      where: { status: 'completed' },
      distinct: true,
      col: 'userId'
    });

    const completedAttempts = await ExamAttempt.findAll({
      where: { status: 'completed' },
      attributes: ['score', 'percentage', 'timeUsed']
    });

    let avgScore = 0;
    let topScore = 0;
    let avgTime = 0;

    if (completedAttempts.length > 0) {
      const totalScore = completedAttempts.reduce((sum, a) => sum + parseFloat(a.percentage), 0);
      avgScore = Math.round(totalScore / completedAttempts.length);

      topScore = Math.max(...completedAttempts.map(a => a.score));

      const totalTime = completedAttempts.reduce((sum, a) => sum + (a.timeUsed || 0), 0);
      avgTime = Math.round(totalTime / completedAttempts.length / 60); // em minutos
    }

    res.json({
      success: true,
      stats: {
        totalStudents,
        avgScore,
        topScore,
        avgTime
      }
    });

  } catch (error) {
    console.error('Erro ao obter estatísticas:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao obter estatísticas'
    });
  }
});

// Listar todos os resultados
router.get('/results', isAuthenticated, isAdmin, auditMiddleware('view_all_results', 'admin'), async (req, res) => {
  try {
    const results = await ExamAttempt.findAll({
      where: { status: 'completed' },
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email', 'picture']
      }],
      order: [['endTime', 'DESC']]
    });

    const formattedResults = results.map(attempt => ({
      id: attempt.id,
      name: attempt.user.name,
      email: attempt.user.email,
      picture: attempt.user.picture,
      score: attempt.score,
      total: attempt.totalQuestions,
      percentage: parseFloat(attempt.percentage),
      timeUsed: attempt.timeUsed,
      startTime: attempt.startTime,
      endTime: attempt.endTime,
      timestamp: attempt.endTime
    }));

    res.json({
      success: true,
      results: formattedResults
    });

  } catch (error) {
    console.error('Erro ao listar resultados:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao listar resultados'
    });
  }
});

// Obter resultado detalhado de um aluno específico
router.get('/results/:attemptId', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const { attemptId } = req.params;

    const attempt = await ExamAttempt.findOne({
      where: { id: attemptId, status: 'completed' },
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email', 'picture']
      }]
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Resultado não encontrado'
      });
    }

    res.json({
      success: true,
      result: {
        id: attempt.id,
        user: {
          name: attempt.user.name,
          email: attempt.user.email,
          picture: attempt.user.picture
        },
        score: attempt.score,
        total: attempt.totalQuestions,
        percentage: parseFloat(attempt.percentage),
        timeUsed: attempt.timeUsed,
        startTime: attempt.startTime,
        endTime: attempt.endTime,
        answers: attempt.answers,
        questions: attempt.questionOrder
      }
    });

  } catch (error) {
    console.error('Erro ao obter resultado detalhado:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao obter resultado detalhado'
    });
  }
});

// Exportar resultados (CSV)
router.get('/export/csv', isAuthenticated, isAdmin, auditMiddleware('export_results', 'admin'), async (req, res) => {
  try {
    const results = await ExamAttempt.findAll({
      where: { status: 'completed' },
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }],
      order: [['endTime', 'DESC']]
    });

    // Gerar CSV
    const headers = ['Nome', 'Email', 'Nota', 'Total', 'Porcentagem', 'Tempo (min)', 'Data Início', 'Data Fim'];
    const rows = results.map(a => [
      a.user.name,
      a.user.email,
      a.score,
      a.totalQuestions,
      `${a.percentage}%`,
      Math.round((a.timeUsed || 0) / 60),
      new Date(a.startTime).toLocaleString('pt-BR'),
      new Date(a.endTime).toLocaleString('pt-BR')
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename=resultados_spa.csv');
    res.send('\ufeff' + csv); // BOM para UTF-8

  } catch (error) {
    console.error('Erro ao exportar CSV:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao exportar resultados'
    });
  }
});

// Exportar resultados (JSON)
router.get('/export/json', isAuthenticated, isAdmin, auditMiddleware('export_results', 'admin'), async (req, res) => {
  try {
    const results = await ExamAttempt.findAll({
      where: { status: 'completed' },
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }],
      order: [['endTime', 'DESC']]
    });

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=resultados_spa.json');
    res.json({
      exportDate: new Date().toISOString(),
      totalResults: results.length,
      results: results
    });

  } catch (error) {
    console.error('Erro ao exportar JSON:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao exportar resultados'
    });
  }
});

// Listar logs de auditoria
router.get('/audit-logs', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 50, action, userId } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (action) where.action = action;
    if (userId) where.userId = userId;

    const { count, rows } = await AuditLog.findAndCountAll({
      where,
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email'],
        required: false
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      success: true,
      logs: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit)
      }
    });

  } catch (error) {
    console.error('Erro ao listar logs:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao listar logs de auditoria'
    });
  }
});

// Listar usuários
router.get('/users', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'isActive', 'lastLogin', 'createdAt'],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      users
    });

  } catch (error) {
    console.error('Erro ao listar usuários:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao listar usuários'
    });
  }
});

// Ativar/desativar usuário
router.patch('/users/:userId/toggle-active', isAuthenticated, isAdmin, auditMiddleware('toggle_user_status', 'admin'), async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuário não encontrado'
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `Usuário ${user.isActive ? 'ativado' : 'desativado'} com sucesso`,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isActive: user.isActive
      }
    });

  } catch (error) {
    console.error('Erro ao alterar status do usuário:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao alterar status do usuário'
    });
  }
});

module.exports = router;
