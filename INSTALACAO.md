# 🚀 Instalação do Sistema de Provas SPA

Guia completo para configurar o sistema de provas online do Seminário Presbiteriano da Amazônia.

---

## ⚡ Instalação Automática (Recomendado)

```bash
cd backend
bash scripts/setup.sh
```

O script irá:
- ✅ Verificar pré-requisitos
- ✅ Instalar dependências
- ✅ Configurar variáveis de ambiente
- ✅ Criar banco de dados
- ✅ Inicializar tabelas
- ✅ Criar usuário administrador

**Tempo estimado:** 5-10 minutos

---

## 📋 Instalação Manual

### 1. Pré-requisitos

Certifique-se de ter instalado:

- **Node.js** 18+ → https://nodejs.org/
- **PostgreSQL** 14+ → https://www.postgresql.org/download/
- **Git** → https://git-scm.com/downloads

Verificar instalação:
```bash
node --version    # deve ser v18+
npm --version
psql --version    # deve ser 14+
```

### 2. Clonar/Acessar o Projeto

```bash
cd spa-prova-sistema
```

### 3. Instalar Dependências

```bash
cd backend
npm install
```

### 4. Configurar PostgreSQL

**Opção A: Linha de comando**
```bash
createdb spa_prova
```

**Opção B: Via psql**
```bash
psql -U postgres
```
```sql
CREATE DATABASE spa_prova;
\q
```

### 5. Configurar Google OAuth

📖 **Guia detalhado:** [docs/GOOGLE_OAUTH_SETUP.md](./docs/GOOGLE_OAUTH_SETUP.md)

**Resumo:**
1. Acesse: https://console.cloud.google.com/
2. Crie projeto "SPA Prova"
3. Ative Google+ API
4. Configure OAuth consent screen
5. Crie credenciais OAuth 2.0
6. Anote Client ID e Client Secret

### 6. Configurar Variáveis de Ambiente

```bash
cp .env.example .env
nano .env  # ou use seu editor preferido
```

**Configure os seguintes valores:**

```env
# Banco de Dados
DB_HOST=localhost
DB_PORT=5432
DB_NAME=spa_prova
DB_USER=postgres
DB_PASSWORD=SUA_SENHA_POSTGRES_AQUI

# Sessão (gere uma chave aleatória)
SESSION_SECRET=COLE_CHAVE_ALEATORIA_AQUI

# Google OAuth
GOOGLE_CLIENT_ID=seu-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=seu-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# Admin
ADMIN_EMAIL=admin@spa.edu.br

# Frontend
FRONTEND_URL=http://localhost:8080
```

**Gerar SESSION_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 7. Inicializar Banco de Dados

```bash
npm run init-db
```

**Importante:** Anote as credenciais de admin exibidas!

### 8. Iniciar o Sistema

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npx http-server -p 8080 --cors
```

### 9. Acessar o Sistema

- 🎓 **Prova (Alunos):** http://localhost:8080/exam.html
- 👨‍🏫 **Painel Admin:** http://localhost:8080/admin.html
- 🔧 **API:** http://localhost:3000

---

## ✅ Verificação da Instalação

### Teste 1: Health Check

```bash
curl http://localhost:3000/health
```

**Resposta esperada:**
```json
{
  "success": true,
  "status": "healthy",
  "database": "connected"
}
```

### Teste 2: Login de Aluno

1. Acesse: http://localhost:8080/exam.html
2. Clique em "Entrar com Google"
3. Faça login com sua conta Google
4. ✅ Você deve ver a tela da prova

### Teste 3: Login de Admin

1. Acesse: http://localhost:8080/admin.html
2. Faça login com o email configurado como admin
3. ✅ Você deve ver o dashboard administrativo

---

## 🐛 Solução de Problemas

### Erro: "Cannot connect to database"

**Causa:** PostgreSQL não está rodando ou credenciais incorretas

**Solução:**
```bash
# Verificar se PostgreSQL está ativo
sudo systemctl status postgresql  # Linux
brew services list                 # macOS

# Iniciar PostgreSQL
sudo systemctl start postgresql   # Linux
brew services start postgresql    # macOS

# Testar conexão
psql -U postgres -d spa_prova
```

### Erro: "redirect_uri_mismatch" (Google OAuth)

**Causa:** URL de callback não autorizada

**Solução:**
1. Acesse Google Cloud Console
2. Vá em "Credentials"
3. Verifique que está cadastrado:
   ```
   http://localhost:3000/auth/google/callback
   ```

### Erro: CORS no navegador

**Causa:** FRONTEND_URL incorreto no .env

**Solução:**
```bash
# Edite .env e garanta:
FRONTEND_URL=http://localhost:8080

# Reinicie o backend
npm run dev
```

### Porta 3000 ou 8080 já em uso

```bash
# Descobrir processo usando a porta
lsof -i :3000
lsof -i :8080

# Matar processo (substitua PID)
kill -9 PID

# Ou usar portas diferentes
# Backend: PORT=3001 npm run dev
# Frontend: npx http-server -p 8081 --cors
```

### Erro ao inicializar banco de dados

```bash
# Verificar permissões do usuário postgres
psql -U postgres

# Dar permissões ao banco
GRANT ALL PRIVILEGES ON DATABASE spa_prova TO postgres;

# Deletar e recriar banco (CUIDADO: apaga todos os dados!)
dropdb spa_prova
createdb spa_prova
npm run init-db
```

---

## 📁 Estrutura do Projeto

```
spa-prova-sistema/
├── backend/                    # API Node.js
│   ├── config/                # Configurações
│   ├── database/              # Modelos e migrações
│   ├── middleware/            # Auth e auditoria
│   ├── routes/                # Rotas da API
│   ├── data/                  # Banco de questões
│   ├── scripts/               # Scripts úteis
│   ├── .env                   # Variáveis de ambiente
│   ├── package.json           # Dependências
│   └── server.js              # Servidor principal
│
├── frontend/                   # Interface web
│   ├── exam.html              # Página da prova
│   ├── admin.html             # Painel admin
│   └── config.js              # Config da API
│
└── docs/                       # Documentação
    ├── GOOGLE_OAUTH_SETUP.md  # Setup OAuth
    ├── QUICKSTART.md          # Início rápido
    └── DATABASE.md            # Schema do banco
```

---

## 🔒 Segurança

### Práticas Implementadas

✅ Autenticação OAuth 2.0 com Google
✅ Sessões criptografadas
✅ Proteção CSRF
✅ Headers de segurança (Helmet)
✅ CORS configurado
✅ Logs de auditoria completos
✅ Validação de inputs
✅ SQL Injection protection (ORM)

### Para Produção

⚠️ **IMPORTANTE antes de colocar em produção:**

- [ ] Usar HTTPS (certificado SSL)
- [ ] Configurar domínio próprio
- [ ] Atualizar URLs no Google Cloud
- [ ] Usar banco de dados dedicado
- [ ] Configurar backups automáticos
- [ ] Implementar rate limiting
- [ ] Configurar firewall
- [ ] Monitoramento de erros (Sentry, etc)

---

## 📊 Comandos Úteis

```bash
# Desenvolvimento
npm run dev              # Iniciar com auto-reload

# Produção
npm start                # Iniciar servidor

# Banco de Dados
npm run init-db          # Inicializar/resetar banco

# Scripts
node scripts/create-admin.js    # Criar admin manualmente
bash scripts/setup.sh           # Setup automático

# Testes
curl http://localhost:3000/health           # Health check
curl http://localhost:3000/auth/status      # Status de autenticação
```

---

## 📚 Próximos Passos

1. ✅ **Sistema instalado e funcionando**

2. 📝 **Personalizar conteúdo:**
   - Adicionar mais questões em `backend/data/questions.js`
   - Personalizar textos no frontend

3. 👥 **Adicionar usuários:**
   - Adicionar emails de teste no Google Cloud (se modo teste)
   - Ou publicar o app para permitir qualquer usuário

4. 🎨 **Personalizar visual:**
   - Editar cores e estilos nos arquivos HTML
   - Adicionar logo da instituição

5. 🌐 **Preparar para produção:**
   - Seguir guia de deploy
   - Configurar domínio e SSL

---

## 📖 Documentação Completa

- **README.md** - Visão geral do sistema
- **docs/QUICKSTART.md** - Início rápido
- **docs/GOOGLE_OAUTH_SETUP.md** - Configuração OAuth detalhada
- **docs/DATABASE.md** - Schema e queries do banco

---

## 🆘 Suporte

Precisa de ajuda?

- 📧 Email: ricardo.marqueslima@gmail.com
- 📁 Documentação: Pasta `docs/`
- 🐛 Issues: Reporte problemas técnicos

---

**Desenvolvido para o Seminário Presbiteriano da Amazônia** ❤️

_Última atualização: Dezembro 2024_
