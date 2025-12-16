# 🚀 Guia Rápido de Início

Configure e rode o sistema em **10 minutos**!

## Pré-requisitos

Certifique-se de ter instalado:
- ✅ [Node.js](https://nodejs.org/) (v18+)
- ✅ [PostgreSQL](https://www.postgresql.org/) (v14+)
- ✅ Conta Google

## Instalação Rápida

### 1. Instalar dependências

```bash
cd backend
npm install
```

### 2. Configurar PostgreSQL

```bash
# Criar banco de dados
createdb spa_prova

# OU via psql:
psql -U postgres
CREATE DATABASE spa_prova;
\q
```

### 3. Configurar Google OAuth

📖 **Siga o guia completo:** [GOOGLE_OAUTH_SETUP.md](./GOOGLE_OAUTH_SETUP.md)

**Resumo:**
1. Acesse https://console.cloud.google.com/
2. Crie novo projeto "SPA Prova"
3. Ative Google+ API
4. Configure OAuth consent screen
5. Crie credenciais OAuth 2.0
6. Copie Client ID e Client Secret

### 4. Configurar variáveis de ambiente

```bash
# Copiar arquivo de exemplo
cp .env.example .env

# Editar com suas configurações
nano .env
```

**Configuração mínima:**

```env
# Banco de Dados
DB_HOST=localhost
DB_PORT=5432
DB_NAME=spa_prova
DB_USER=postgres
DB_PASSWORD=SUA_SENHA_POSTGRES

# Sessão (gere uma chave aleatória)
SESSION_SECRET=$(node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")

# Google OAuth (cole suas credenciais)
GOOGLE_CLIENT_ID=seu_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=seu_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# Frontend
FRONTEND_URL=http://localhost:8080
```

**Gerar SESSION_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 5. Inicializar banco de dados

```bash
npm run init-db
```

**Anote as credenciais de admin exibidas!**

### 6. Iniciar o servidor

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npx http-server -p 8080 --cors
```

### 7. Acessar o sistema

- 🎓 **Prova:** http://localhost:8080/exam.html
- 👨‍🏫 **Admin:** http://localhost:8080/admin.html
- 🔧 **API:** http://localhost:3000

## ✅ Verificação

### Teste 1: Health Check da API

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

1. Acesse http://localhost:8080/exam.html
2. Clique em "Entrar com Google"
3. Faça login com sua conta Google
4. Você deve ver a tela da prova

### Teste 3: Login de Admin

1. Acesse http://localhost:8080/admin.html
2. Faça login com Google usando o email configurado como admin
3. Você deve ver o dashboard

## 🐛 Problemas Comuns

### Erro: "Cannot connect to database"

```bash
# Verificar se PostgreSQL está rodando
sudo systemctl status postgresql

# OU no macOS com Homebrew:
brew services list
```

### Erro: "redirect_uri_mismatch" no Google OAuth

Verifique se a URL de callback no Google Cloud Console está exatamente:
```
http://localhost:3000/auth/google/callback
```

### Erro: "CORS" no navegador

Certifique-se que `FRONTEND_URL` no `.env` está:
```env
FRONTEND_URL=http://localhost:8080
```

### Porta 3000 ou 8080 já em uso

```bash
# Matar processos nas portas
lsof -ti:3000 | xargs kill -9
lsof -ti:8080 | xargs kill -9
```

## 📊 Dados de Teste

### Criar usuários de teste

O sistema permite login com qualquer conta Google, mas para testar:

1. **Login como Admin:**
   - Use o email configurado em `ADMIN_EMAIL` no `.env`

2. **Login como Aluno:**
   - Use qualquer outra conta Google

### Fazer uma prova de teste

1. Login como aluno
2. Responda as 16 questões
3. Finalize a prova
4. Veja o gabarito comentado

### Ver resultados no Admin

1. Login como admin
2. Veja as estatísticas
3. Exporte os resultados

## 🔧 Comandos Úteis

```bash
# Reiniciar banco de dados (CUIDADO: apaga todos os dados!)
npm run init-db

# Ver logs em desenvolvimento
npm run dev

# Testar conexão com banco
node -e "const {sequelize} = require('./database/models'); sequelize.authenticate().then(() => console.log('✓ Conectado')).catch(e => console.error('✗', e))"

# Criar usuário admin manualmente
node -e "
const {User} = require('./database/models');
User.create({
  name: 'Admin SPA',
  email: 'admin@spa.edu.br',
  role: 'admin',
  isActive: true
}).then(u => console.log('✓ Admin criado:', u.email));
"
```

## 📚 Próximos Passos

1. ✅ Sistema funcionando localmente
2. 📝 Adicionar mais questões em `backend/data/questions.js`
3. 🎨 Personalizar visual do frontend
4. 🌐 Preparar para produção (ver [DEPLOY_PRODUCTION.md](./DEPLOY_PRODUCTION.md))

## 🆘 Suporte

Problemas? Consulte:
1. [README.md](../README.md) - Documentação completa
2. [GOOGLE_OAUTH_SETUP.md](./GOOGLE_OAUTH_SETUP.md) - Configuração OAuth
3. Email: ricardo.marqueslima@gmail.com

---

**Sistema configurado com sucesso! 🎉**
