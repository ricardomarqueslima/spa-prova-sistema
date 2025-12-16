const express = require('express');
const router = express.Router();
const { ExamAttempt, User } = require('../database/models');
const { isAuthenticated, isStudent } = require('../middleware/auth');
const { auditMiddleware, createAuditLog } = require('../middleware/audit');
const questionBank = require('../data/questions');

// Função para embaralhar array
function shuffleArray(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

// Iniciar nova tentativa de prova
router.post('/start', isAuthenticated, isStudent, auditMiddleware('start_exam', 'exam'), async (req, res) => {
  try {
    // Verificar se já existe uma tentativa em andamento
    const existingAttempt = await ExamAttempt.findOne({
      where: {
        userId: req.user.id,
        status: 'in_progress'
      },
      order: [['createdAt', 'DESC']]
    });

    if (existingAttempt) {
      // Verificar se ainda está dentro do tempo (2 horas)
      const elapsed = Math.floor((Date.now() - new Date(existingAttempt.startTime).getTime()) / 1000);
      const timeLimit = 2 * 60 * 60; // 2 horas

      if (elapsed < timeLimit) {
        // Retornar tentativa existente
        const shuffledQuestions = existingAttempt.questionOrder || shuffleArray(questionBank);

        return res.json({
          success: true,
          message: 'Continuando prova em andamento',
          attempt: {
            id: existingAttempt.id,
            startTime: existingAttempt.startTime,
            timeRemaining: timeLimit - elapsed,
            answers: existingAttempt.answers || {},
            questions: shuffledQuestions.map(q => ({
              ...q,
              options: shuffleArray(q.options)
            }))
          }
        });
      } else {
        // Tempo esgotado, marcar como expirado
        existingAttempt.status = 'expired';
        existingAttempt.endTime = new Date(new Date(existingAttempt.startTime).getTime() + (timeLimit * 1000));
        existingAttempt.timeUsed = timeLimit;
        await existingAttempt.save();
      }
    }

    // Verificar se já completou a prova
    const completedAttempt = await ExamAttempt.findOne({
      where: {
        userId: req.user.id,
        status: 'completed'
      }
    });

    if (completedAttempt) {
      return res.status(400).json({
        success: false,
        message: 'Você já completou esta prova.',
        score: completedAttempt.score,
        total: completedAttempt.totalQuestions
      });
    }

    // Criar nova tentativa
    const shuffledQuestions = shuffleArray(questionBank);

    const attempt = await ExamAttempt.create({
      userId: req.user.id,
      startTime: new Date(),
      questionOrder: shuffledQuestions,
      totalQuestions: questionBank.length,
      status: 'in_progress',
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });

    res.json({
      success: true,
      message: 'Prova iniciada com sucesso',
      attempt: {
        id: attempt.id,
        startTime: attempt.startTime,
        timeRemaining: 2 * 60 * 60, // 2 horas em segundos
        answers: {},
        questions: shuffledQuestions.map(q => ({
          ...q,
          options: shuffleArray(q.options)
        }))
      }
    });

  } catch (error) {
    console.error('Erro ao iniciar prova:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao iniciar prova'
    });
  }
});

// Salvar resposta
router.post('/answer', isAuthenticated, isStudent, async (req, res) => {
  try {
    const { attemptId, questionId, answer } = req.body;

    if (!attemptId || !questionId || !answer) {
      return res.status(400).json({
        success: false,
        message: 'Dados incompletos'
      });
    }

    const attempt = await ExamAttempt.findOne({
      where: {
        id: attemptId,
        userId: req.user.id,
        status: 'in_progress'
      }
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Tentativa de prova não encontrada ou já finalizada'
      });
    }

    // Verificar tempo
    const elapsed = Math.floor((Date.now() - new Date(attempt.startTime).getTime()) / 1000);
    if (elapsed >= 2 * 60 * 60) {
      attempt.status = 'expired';
      await attempt.save();

      return res.status(400).json({
        success: false,
        message: 'Tempo esgotado'
      });
    }

    // Atualizar respostas
    const answers = attempt.answers || {};
    answers[questionId] = answer;
    attempt.answers = answers;
    await attempt.save();

    res.json({
      success: true,
      message: 'Resposta salva',
      answeredCount: Object.keys(answers).length
    });

  } catch (error) {
    console.error('Erro ao salvar resposta:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao salvar resposta'
    });
  }
});

// Finalizar prova
router.post('/submit', isAuthenticated, isStudent, auditMiddleware('submit_exam', 'exam'), async (req, res) => {
  try {
    const { attemptId } = req.body;

    const attempt = await ExamAttempt.findOne({
      where: {
        id: attemptId,
        userId: req.user.id,
        status: 'in_progress'
      }
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Tentativa de prova não encontrada'
      });
    }

    // Calcular pontuação
    const answers = attempt.answers || {};
    const questions = attempt.questionOrder || questionBank;
    let correctCount = 0;

    questions.forEach(question => {
      if (answers[question.id] === question.correct) {
        correctCount++;
      }
    });

    const percentage = ((correctCount / questions.length) * 100).toFixed(2);
    const timeUsed = Math.floor((Date.now() - new Date(attempt.startTime).getTime()) / 1000);

    // Atualizar tentativa
    attempt.status = 'completed';
    attempt.endTime = new Date();
    attempt.timeUsed = timeUsed;
    attempt.score = correctCount;
    attempt.percentage = percentage;
    await attempt.save();

    res.json({
      success: true,
      message: 'Prova finalizada com sucesso',
      result: {
        score: correctCount,
        total: questions.length,
        percentage: parseFloat(percentage),
        timeUsed
      }
    });

  } catch (error) {
    console.error('Erro ao finalizar prova:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao finalizar prova'
    });
  }
});

// Obter resultado
router.get('/result/:attemptId', isAuthenticated, async (req, res) => {
  try {
    const { attemptId } = req.params;

    const attempt = await ExamAttempt.findOne({
      where: {
        id: attemptId,
        userId: req.user.id
      },
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }]
    });

    if (!attempt) {
      return res.status(404).json({
        success: false,
        message: 'Resultado não encontrado'
      });
    }

    if (attempt.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Prova ainda não foi finalizada'
      });
    }

    const questions = attempt.questionOrder || questionBank;

    res.json({
      success: true,
      result: {
        score: attempt.score,
        total: attempt.totalQuestions,
        percentage: parseFloat(attempt.percentage),
        timeUsed: attempt.timeUsed,
        startTime: attempt.startTime,
        endTime: attempt.endTime,
        questions: questions,
        answers: attempt.answers
      },
      user: {
        name: attempt.user.name,
        email: attempt.user.email
      }
    });

  } catch (error) {
    console.error('Erro ao obter resultado:', error);
    res.status(500).json({
      success: false,
      message: 'Erro ao obter resultado'
    });
  }
});

module.exports = router;
