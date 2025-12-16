# 🚀 COMECE AQUI - Deploy Completo

**Sistema de Provas Online - Seminário Presbiteriano da Amazônia**

Este guia vai colocar seu sistema no ar em **3 etapas simples**.

---

## 📌 O Que Você Vai Fazer

1. ✅ Enviar código para o GitHub
2. ✅ Configurar Google OAuth
3. ✅ Fazer deploy no VPS

**Tempo total:** ~30 minutos

---

## 🎯 Passo 1: GitHub (5 minutos)

### Abrir Terminal

```bash
cd '/Users/ricardomarquesdelima/Library/CloudStorage/GoogleDrive-ricardo.marqueslima@gmail.com/Meu Drive/Seminário PA/Disciplinas/Português/Português 2/Prova Final 2025/spa-prova-sistema'
```

### Comandos

```bash
# Inicializar Git
git init
git add .
git commit -m "Sistema SPA Prova v1.0"

# Conectar com GitHub
git remote add origin https://github.com/ricardomarqueslima/spa-prova-sistema.git
git branch -M main
git push -u origin main
```

**Antes do push:**
1. Acesse: https://github.com/ricardomarqueslima
2. Clique em **"New repository"**
3. Nome: `spa-prova-sistema`
4. Visibility: **Private**
5. **Create repository**

**Para autenticar:**
- Username: `ricardomarqueslima`
- Password: **Personal Access Token** (criar em GitHub → Settings → Developer settings → Personal access tokens)

✅ **Código salvo no GitHub!**

---

## 🔐 Passo 2: Google OAuth (10 minutos)

### Criar Credenciais de Produção

1. Acesse: https://console.cloud.google.com/

2. Vá no projeto **"SPA Prova"** (ou crie um novo)

3. **APIs & Services → Credentials**

4. **Criar novo OAuth Client** (ou editar existente):
   - **Application type:** Web application
   - **Name:** SPA Prova - Produção

5. **Authorized JavaScript origins:**
   ```
   https://presbiteriodoamazonas.org.br
   ```

6. **Authorized redirect URIs:**
   ```
   https://presbiteriodoamazonas.org.br/auth/google/callback
   ```

7. **Create** → **Copie o Client ID e Client Secret**

✅ **OAuth configurado!**

---

## 🌐 Passo 3: Deploy no VPS (15 minutos)

### A. Conectar ao VPS

```bash
ssh wwpres@162.240.158.3
```

### B. Instalar Node.js (se não tiver)

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm alias default 18
```

### C. Criar Banco PostgreSQL

**Via cPanel:**
1. https://presbiteriodoamazonas.org.br:2083
2. **PostgreSQL Database Wizard**
3. Banco: `wwpres_spa_prova`
4. Usuário: `wwpres_spa_user`
5. Senha forte → **ANOTE!**
6. **ALL PRIVILEGES**

### D. Clonar e Configurar

```bash
# Criar diretório
mkdir -p ~/apps && cd ~/apps

# Clonar
git clone https://github.com/ricardomarqueslima/spa-prova-sistema.git
cd spa-prova-sistema/backend

# Copiar config
cp .env.production.example .env

# Editar
nano .env
```

**Cole no .env (ajuste os valores):**

```env
PORT=3000
NODE_ENV=production

DB_HOST=localhost
DB_PORT=5432
DB_NAME=wwpres_spa_prova
DB_USER=wwpres_spa_user
DB_PASSWORD=SUA_SENHA_DO_BANCO

SESSION_SECRET=COLE_CHAVE_ALEATORIA_AQUI

GOOGLE_CLIENT_ID=seu-client-id-de-producao.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=seu-client-secret-de-producao
GOOGLE_CALLBACK_URL=https://presbiteriodoamazonas.org.br/auth/google/callback

ADMIN_EMAIL=admin@presbiteriodoamazonas.org.br
FRONTEND_URL=https://presbiteriodoamazonas.org.br
```

**Gerar SESSION_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

**Salvar:** Ctrl+O → Enter → Ctrl+X

### E. Instalar e Iniciar

```bash
# Instalar dependências
npm install --production

# Instalar PM2
npm install -g pm2

# Inicializar banco
npm run init-db

# Iniciar app
pm2 start server.js --name spa-prova
pm2 startup
pm2 save
```

### F. Configurar Servidor Web

**Opção 1: Via cPanel (Mais Fácil)**

1. cPanel → **"Setup Node.js App"**
2. Preencher:
   - Application root: `apps/spa-prova-sistema/backend`
   - Application URL: `https://presbiteriodoamazonas.org.br`
   - Application startup file: `server.js`
3. **Create**

**Opção 2: Nginx Manual**

Criar arquivo `/etc/nginx/sites-available/spa-prova`:

```nginx
server {
    listen 80;
    listen 443 ssl http2;
    server_name presbiteriodoamazonas.org.br www.presbiteriodoamazonas.org.br;

    # Proxy para backend
    location ~ ^/(auth|api|health) {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Arquivos estáticos do frontend
    location / {
        root /home/wwpres/apps/spa-prova-sistema/frontend;
        try_files $uri $uri/ =404;
        index exam.html;
    }
}
```

Ativar:
```bash
sudo ln -s /etc/nginx/sites-available/spa-prova /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### G. Ativar SSL

**Via cPanel:**
1. SSL/TLS Status → AutoSSL

**Via Certbot:**
```bash
sudo certbot --nginx -d presbiteriodoamazonas.org.br
```

### H. Testar!

```bash
curl https://presbiteriodoamazonas.org.br/health
```

**Deve retornar:**
```json
{"success":true,"status":"healthy","database":"connected"}
```

---

## ✅ Sistema Online!

**Acessar:**
- 🎓 **Prova:** https://presbiteriodoamazonas.org.br/exam.html
- 👨‍🏫 **Admin:** https://presbiteriodoamazonas.org.br/admin.html

---

## 🔄 Atualizar Depois

### No seu Mac:

```bash
cd spa-prova-sistema
# Fazer alterações...
git add .
git commit -m "Descrição das mudanças"
git push
```

### No VPS:

```bash
cd ~/apps/spa-prova-sistema
bash deploy.sh
```

---

## 🐛 Problemas Comuns

### API não responde

```bash
pm2 logs spa-prova
pm2 restart spa-prova
```

### Erro no banco

```bash
psql -U wwpres_spa_user -d wwpres_spa_prova -h localhost
```

### OAuth não funciona

1. Verifique se usou **HTTPS** nas URLs do Google Cloud
2. Verifique GOOGLE_CALLBACK_URL no .env
3. Limpe cache do navegador

---

## 📚 Documentação Completa

- **DEPLOY_RAPIDO.md** - Guia detalhado de deploy
- **GITHUB_SETUP.md** - Configuração do GitHub
- **docs/DEPLOY_VPS.md** - Deploy completo no VPS
- **docs/GOOGLE_OAUTH_SETUP.md** - OAuth passo a passo
- **README.md** - Documentação completa do sistema

---

## 📞 Precisa de Ajuda?

**Email:** ricardo.marqueslima@gmail.com

**Comandos Úteis:**

```bash
# Ver logs
pm2 logs spa-prova

# Status
pm2 status

# Reiniciar
pm2 restart spa-prova

# Monitorar
pm2 monit
```

---

## 🎉 Pronto!

Seu sistema está no ar em:
**https://presbiteriodoamazonas.org.br**

**Próximos passos:**
1. ✅ Teste o login de alunos
2. ✅ Teste o painel admin
3. ✅ Faça uma prova de teste
4. ✅ Configure backup automático (ver docs/DEPLOY_VPS.md)

---

**Desenvolvido com ❤️ para o Seminário Presbiteriano da Amazônia**
