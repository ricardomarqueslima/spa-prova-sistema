// Configuração do Frontend
const API_CONFIG = {
  // URL da API Backend - detecta automaticamente ambiente
  baseURL: window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:3000'  // Desenvolvimento
    : window.location.origin,   // Produção (usa o mesmo domínio)

  // Endpoints
  endpoints: {
    // Autenticação
    googleLogin: '/auth/google',
    logout: '/auth/logout',
    authStatus: '/auth/status',
    me: '/auth/me',

    // Exame
    startExam: '/api/exam/start',
    saveAnswer: '/api/exam/answer',
    submitExam: '/api/exam/submit',
    getResult: '/api/exam/result',

    // Admin
    stats: '/api/admin/stats',
    results: '/api/admin/results',
    exportCSV: '/api/admin/export/csv',
    exportJSON: '/api/admin/export/json',
    auditLogs: '/api/admin/audit-logs',
    users: '/api/admin/users'
  }
};

// Função auxiliar para fazer requisições
async function apiRequest(endpoint, options = {}) {
  const url = `${API_CONFIG.baseURL}${endpoint}`;

  const defaultOptions = {
    credentials: 'include', // Importante para cookies de sessão
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  };

  const mergedOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers
    }
  };

  try {
    const response = await fetch(url, mergedOptions);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Erro na requisição');
    }

    return data;
  } catch (error) {
    console.error('Erro na API:', error);
    throw error;
  }
}

// Exportar para uso global
window.API_CONFIG = API_CONFIG;
window.apiRequest = apiRequest;
