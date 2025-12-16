# 🚀 Deploy Rápido - GitHub → VPS

Guia definitivo para colocar o sistema no ar em **30 minutos**.

---

## Parte 1: Enviar para GitHub (5 minutos)

### 1. Abrir Terminal e ir para o projeto

```bash
cd '/Users/ricardomarquesdelima/Library/CloudStorage/GoogleDrive-ricardo.marqueslima@gmail.com/Meu Drive/Seminário PA/Disciplinas/Português/Português 2/Prova Final 2025/spa-prova-sistema'
```

### 2. Inicializar Git

```bash
git init
git add .
git commit -m "Initial commit: Sistema de Provas SPA v1.0"
```

### 3. Criar repositório no GitHub

1. Acesse: https://github.com/ricardomarqueslima
2. Clique em **"New repository"**
3. Nome: `spa-prova-sistema`
4. Visibility: **Private**
5. **NÃO** marque nada (README, .gitignore, etc)
6. **Create repository**

### 4. Enviar código

```bash
git remote add origin https://github.com/ricardomarqueslima/spa-prova-sistema.git
git branch -M main
git push -u origin main
```

**Senha:** Use Personal Access Token (não a senha do GitHub)
- Criar token: GitHub → Settings → Developer settings → Personal access tokens → Generate new token → Marque `repo`

✅ **Código no GitHub!**

---

## Parte 2: Deploy no VPS (25 minutos)

### 1. Conectar ao VPS

```bash
ssh wwpres@162.240.158.3
```

### 2. Instalar Node.js (se não tiver)

```bash
# Instalar NVM
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc

# Instalar Node 18
nvm install 18
nvm use 18
nvm alias default 18
```

### 3. Criar banco de dados PostgreSQL

**Via cPanel:**
1. Acesse: https://presbiteriodoamazonas.org.br:2083
2. Usuário: `wwpres`
3. Vá em **"PostgreSQL Database Wizard"**
4. Crie banco: `wwpres_spa_prova`
5. Crie usuário: `wwpres_spa_user`
6. Senha forte → **ANOTE!**
7. Dê **ALL PRIVILEGES**

### 4. Clonar repositório do GitHub

```bash
# Criar diretório
mkdir -p ~/apps
cd ~/apps

# Clonar (se privado, use token como senha)
git clone https://github.com/ricardomarqueslima/spa-prova-sistema.git
cd spa-prova-sistema
```

### 5. Configurar variáveis de ambiente

```bash
cd backend
cp .env.production.example .env
nano .env
```

**Configure (cole no nano):**

```env
PORT=3000
NODE_ENV=production

DB_HOST=localhost
DB_PORT=5432
DB_NAME=wwpres_spa_prova
DB_USER=wwpres_spa_user
DB_PASSWORD=SENHA_DO_BANCO_AQUI

SESSION_SECRET=COLE_CHAVE_ALEATORIA_AQUI
GOOGLE_CLIENT_ID=seu-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=seu-client-secret
GOOGLE_CALLBACK_URL=https://presbiteriodoamazonas.org.br/auth/google/callback

ADMIN_EMAIL=admin@presbiteriodoamazonas.org.br
FRONTEND_URL=https://presbiteriodoamazonas.org.br
```

**Gerar SESSION_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

**Salvar:** Ctrl+O, Enter, Ctrl+X

### 6. Atualizar Google OAuth

1. Acesse: https://console.cloud.google.com/
2. Vá no projeto "SPA Prova"
3. APIs & Services → Credentials → Edite o OAuth client

**Adicione:**
- Authorized JavaScript origins: `https://presbiteriodoamazonas.org.br`
- Authorized redirect URIs: `https://presbiteriodoamazonas.org.br/auth/google/callback`

### 7. Instalar dependências e inicializar

```bash
# Instalar
npm install --production

# Instalar PM2
npm install -g pm2

# Inicializar banco
npm run init-db
```

**ANOTE as credenciais de admin exibidas!**

### 8. Iniciar aplicação

```bash
pm2 start server.js --name spa-prova
pm2 startup
pm2 save
```

### 9. Configurar Proxy Reverso

**Via cPanel (Mais fácil):**

1. cPanel → **"Setup Node.js App"**
2. Preencha:
   - Application root: `apps/spa-prova-sistema/backend`
   - Application URL: `https://presbiteriodoamazonas.org.br`
   - Application startup file: `server.js`
   - Node.js version: 18.x
3. **Create**

**OU via SSH (Nginx manual):**

Criar `/etc/nginx/sites-available/spa-prova`:

```nginx
server {
    listen 80;
    server_name presbiteriodoamazonas.org.br www.presbiteriodoamazonas.org.br;

    location /auth/ {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        root /home/wwpres/apps/spa-prova-sistema/frontend;
        try_files $uri $uri/ =404;
    }
}
```

Ativar:
```bash
sudo ln -s /etc/nginx/sites-available/spa-prova /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 10. Configurar SSL

**Via cPanel:**
1. cPanel → **"SSL/TLS Status"**
2. **AutoSSL** → Run

**OU via Certbot:**
```bash
sudo certbot --nginx -d presbiteriodoamazonas.org.br
```

### 11. Testar!

```bash
# No VPS
curl http://localhost:3000/health

# Do seu computador
curl https://presbiteriodoamazonas.org.br/health
```

**Acesse:**
- 🎓 **Prova:** https://presbiteriodoamazonas.org.br/exam.html
- 👨‍🏫 **Admin:** https://presbiteriodoamazonas.org.br/admin.html

---

## ✅ Checklist Rápido

**GitHub:**
- [ ] Repositório criado
- [ ] Código enviado

**VPS:**
- [ ] Node.js instalado
- [ ] PostgreSQL configurado
- [ ] Repositório clonado
- [ ] .env configurado
- [ ] Google OAuth atualizado para HTTPS
- [ ] Dependências instaladas
- [ ] Banco inicializado
- [ ] PM2 rodando
- [ ] Proxy configurado
- [ ] SSL ativo

**Teste:**
- [ ] `/health` responde
- [ ] Login de aluno funciona
- [ ] Login de admin funciona

---

## 🔄 Atualizar Sistema (depois)

Sempre que fizer alterações no código:

**No seu computador:**
```bash
git add .
git commit -m "Descrição das alterações"
git push
```

**No VPS:**
```bash
cd ~/apps/spa-prova-sistema
bash deploy.sh
```

---

## 🐛 Problemas?

### API não responde

```bash
pm2 logs spa-prova
pm2 restart spa-prova
```

### Erro de banco de dados

```bash
# Testar conexão
psql -U wwpres_spa_user -d wwpres_spa_prova -h localhost
```

### Erro 502 Bad Gateway

```bash
pm2 status  # Verificar se app está rodando
sudo nginx -t  # Verificar configuração
```

### Google OAuth não funciona

1. Verifique se as URLs no Google Cloud estão corretas (HTTPS!)
2. Verifique GOOGLE_CALLBACK_URL no .env
3. Verifique FRONTEND_URL no .env

---

## 📞 Comandos Úteis

```bash
# Ver logs
pm2 logs spa-prova

# Status
pm2 status

# Reiniciar
pm2 restart spa-prova

# Monitorar
pm2 monit

# Atualizar
cd ~/apps/spa-prova-sistema
bash deploy.sh
```

---

## 🎉 Pronto!

Sistema online em:
**https://presbiteriodoamazonas.org.br**

**Próximos passos:**
1. Testar login de alunos
2. Testar painel admin
3. Fazer uma prova de teste
4. Configurar backup automático

---

Dúvidas? ricardo.marqueslima@gmail.com
