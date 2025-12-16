# Sistema de Provas Online - SPA

Sistema completo e seguro para aplicação de provas online do Seminário Presbiteriano da Amazônia (SPA).

## 🎯 Funcionalidades

### Para Alunos
- ✅ Login seguro com Google OAuth
- ✅ Prova com timer de 2 horas
- ✅ Questões e alternativas embaralhadas
- ✅ Salvamento automático de progresso
- ✅ Gabarito comentado após finalização
- ✅ Feedback instantâneo de desempenho

### Para Professores/Admin
- ✅ Painel administrativo completo
- ✅ Visualização de estatísticas em tempo real
- ✅ Listagem de todos os resultados
- ✅ Exportação em CSV e JSON
- ✅ Logs de auditoria detalhados
- ✅ Gerenciamento de usuários

## 🏗️ Arquitetura

```
spa-prova-sistema/
├── backend/              # API Node.js + Express
│   ├── config/          # Configurações (Passport, etc)
│   ├── database/        # Modelos e migrações
│   ├── middleware/      # Autenticação e auditoria
│   ├── routes/          # Rotas da API
│   ├── data/            # Banco de questões
│   └── server.js        # Servidor principal
│
├── frontend/            # Interface web
│   ├── exam.html       # Página da prova
│   ├── admin.html      # Painel administrativo
│   └── config.js       # Configuração da API
│
└── database/           # Scripts do banco de dados
```

## 🔒 Segurança Implementada

1. **Autenticação OAuth 2.0** com Google
2. **Sessões seguras** com express-session
3. **Criptografia de senhas** com bcrypt
4. **Proteção CSRF** e headers de segurança (Helmet)
5. **CORS** configurado para domínios específicos
6. **Logs de auditoria** para todas as ações
7. **Validação de inputs** e sanitização
8. **Prevenção de SQL Injection** (Sequelize ORM)

## 📋 Requisitos

- **Node.js** 18.x ou superior
- **PostgreSQL** 14.x ou superior
- **npm** ou **yarn**
- Conta Google Cloud Platform (para OAuth)

## 🚀 Instalação

### 1. Clonar o projeto

```bash
cd spa-prova-sistema
```

### 2. Instalar dependências do backend

```bash
cd backend
npm install
```

### 3. Configurar PostgreSQL

```bash
# No PostgreSQL, criar o banco de dados
createdb spa_prova

# Ou via psql:
psql -U postgres
CREATE DATABASE spa_prova;
\q
```

### 4. Configurar Google OAuth

Siga o guia em `docs/GOOGLE_OAUTH_SETUP.md` para:
- Criar projeto no Google Cloud Platform
- Configurar OAuth 2.0
- Obter Client ID e Client Secret

### 5. Configurar variáveis de ambiente

```bash
cd backend
cp .env.example .env
nano .env  # ou seu editor preferido
```

Edite o `.env` com suas credenciais:

```env
# Banco de Dados
DB_HOST=localhost
DB_PORT=5432
DB_NAME=spa_prova
DB_USER=postgres
DB_PASSWORD=sua_senha_postgres

# Sessão (gere uma chave aleatória segura)
SESSION_SECRET=cole_chave_aleatoria_muito_segura_aqui

# Google OAuth
GOOGLE_CLIENT_ID=seu_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=seu_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# Admin
ADMIN_EMAIL=admin@spa.edu.br
ADMIN_PASSWORD=SPA@admin2024

# Frontend
FRONTEND_URL=http://localhost:8080
```

**⚠️ IMPORTANTE:** Gere uma chave secreta forte:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 6. Inicializar o banco de dados

```bash
npm run init-db
```

Este comando irá:
- Criar todas as tabelas
- Criar o usuário administrador
- Exibir as credenciais de acesso

### 7. Iniciar o servidor

```bash
# Desenvolvimento (com auto-reload)
npm run dev

# Produção
npm start
```

O servidor estará rodando em `http://localhost:3000`

### 8. Servir o frontend

Em outro terminal:

```bash
cd ../frontend

# Opção 1: Usar http-server (Node.js)
npx http-server -p 8080 --cors

# Opção 2: Usar Python
python3 -m http.server 8080

# Opção 3: Usar PHP
php -S localhost:8080
```

Acesse:
- **Prova:** http://localhost:8080/exam.html
- **Admin:** http://localhost:8080/admin.html

## 🔧 Uso

### Para Alunos

1. Acesse `http://localhost:8080/exam.html`
2. Clique em "Entrar com Google"
3. Faça login com sua conta Google
4. Complete a prova em até 2 horas
5. Veja seu resultado e gabarito comentado

### Para Administradores

1. Acesse `http://localhost:8080/admin.html`
2. Faça login com Google usando a conta de admin
3. Visualize estatísticas e resultados
4. Exporte dados em CSV ou JSON

## 📊 API Endpoints

### Autenticação
- `GET /auth/google` - Iniciar login Google
- `GET /auth/google/callback` - Callback OAuth
- `GET /auth/status` - Verificar autenticação
- `POST /auth/logout` - Fazer logout
- `GET /auth/me` - Dados do usuário atual

### Exame (Requer autenticação)
- `POST /api/exam/start` - Iniciar prova
- `POST /api/exam/answer` - Salvar resposta
- `POST /api/exam/submit` - Finalizar prova
- `GET /api/exam/result/:id` - Obter resultado

### Admin (Requer admin)
- `GET /api/admin/stats` - Estatísticas gerais
- `GET /api/admin/results` - Todos os resultados
- `GET /api/admin/export/csv` - Exportar CSV
- `GET /api/admin/export/json` - Exportar JSON
- `GET /api/admin/audit-logs` - Logs de auditoria
- `GET /api/admin/users` - Listar usuários

## 🗄️ Estrutura do Banco de Dados

### Tabelas

1. **users** - Usuários do sistema
2. **exam_attempts** - Tentativas de prova
3. **audit_logs** - Logs de auditoria

Ver detalhes em `docs/DATABASE.md`

## 🌐 Deploy em Produção

### Opções de Hospedagem

#### 1. Heroku (Recomendado para iniciantes)
- Ver guia em `docs/DEPLOY_HEROKU.md`

#### 2. DigitalOcean / AWS / Google Cloud
- Ver guia em `docs/DEPLOY_VPS.md`

#### 3. Vercel (Frontend) + Railway (Backend)
- Ver guia em `docs/DEPLOY_SERVERLESS.md`

### Checklist de Produção

- [ ] Configurar domínio próprio
- [ ] Certificado SSL (HTTPS)
- [ ] Variáveis de ambiente configuradas
- [ ] Banco de dados em servidor dedicado
- [ ] Backup automático do banco
- [ ] Monitoramento de erros (Sentry, etc)
- [ ] Rate limiting configurado
- [ ] Firewall ativo
- [ ] Logs centralizados

## 🛠️ Desenvolvimento

### Estrutura do Código

```javascript
// Exemplo de uso da API no frontend
async function startExam() {
  try {
    const response = await apiRequest('/api/exam/start', {
      method: 'POST'
    });

    console.log('Prova iniciada:', response.attempt);
  } catch (error) {
    console.error('Erro:', error.message);
  }
}
```

### Adicionar Novas Questões

Edite `backend/data/questions.js`:

```javascript
{
  id: 17,
  type: 'Coordenada',
  typeClass: 'coordenada',
  source: 'Fonte',
  text: 'Pergunta aqui...',
  options: [
    { letter: 'A', text: 'Opção A' },
    { letter: 'B', text: 'Opção B' },
    { letter: 'C', text: 'Opção C' },
    { letter: 'D', text: 'Opção D' }
  ],
  correct: 'A',
  explanation: 'Explicação da resposta correta.'
}
```

## 🐛 Troubleshooting

### Erro de conexão com banco
```bash
# Verificar se PostgreSQL está rodando
sudo systemctl status postgresql

# Verificar credenciais no .env
cat backend/.env
```

### Erro OAuth Google
- Verifique se o Client ID e Secret estão corretos
- Confirme que a URL de callback está cadastrada no Google Cloud
- Certifique-se que o domínio está autorizado

### CORS Error
- Verifique se `FRONTEND_URL` no `.env` está correto
- Em produção, use o domínio real, não localhost

## 📝 Licença

Este projeto é de propriedade do Seminário Presbiteriano da Amazônia (SPA).

## 👥 Suporte

Para suporte, entre em contato com:
- **Email:** suporte@spa.edu.br
- **Desenvolvedor:** ricardo.marqueslima@gmail.com

---

**Desenvolvido com ❤️ para o SPA**
