# 🚀 Deploy no VPS - presbiteriodoamazonas.org.br

Guia completo para fazer deploy do sistema de provas no VPS.

## 📋 Informações do VPS

- **Usuário:** wwpres
- **Domínio:** presbiteriodoamazonas.org.br
- **IP:** 162.240.158.3
- **Home:** /home/wwpres
- **Painel:** cPanel/WHM

---

## Parte 1: Enviar Código para o GitHub

### 1.1. Inicializar Git Localmente

```bash
cd spa-prova-sistema

# Inicializar repositório
git init

# Adicionar todos os arquivos
git add .

# Fazer primeiro commit
git commit -m "Initial commit: Sistema de Provas SPA v1.0

- Backend Node.js com Express
- Autenticação Google OAuth
- PostgreSQL database
- Frontend completo
- Sistema de auditoria
- Documentação completa"
```

### 1.2. Criar Repositório no GitHub

1. Acesse: https://github.com/ricardomarqueslima
2. Clique em **"New repository"** (botão verde)
3. Preencha:
   - **Repository name:** `spa-prova-sistema`
   - **Description:** `Sistema de Provas Online - Seminário Presbiteriano da Amazônia`
   - **Visibility:** ⚪ Private (recomendado) ou ⚪ Public
4. ❌ **NÃO marque** "Add a README" (já temos)
5. Clique em **"Create repository"**

### 1.3. Conectar e Enviar para o GitHub

```bash
# Adicionar remote do GitHub (substitua SEU_USUARIO se necessário)
git remote add origin https://github.com/ricardomarqueslima/spa-prova-sistema.git

# Renomear branch para main
git branch -M main

# Enviar código
git push -u origin main
```

**Se pedir autenticação:**
1. Username: `ricardomarqueslima`
2. Password: Use um **Personal Access Token** (não a senha do GitHub)

**Criar Token de Acesso:**
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token → Marque `repo` → Generate
3. Copie o token e use como senha

---

## Parte 2: Preparar VPS

### 2.1. Conectar ao VPS via SSH

```bash
ssh wwpres@162.240.158.3
```

**Senha:** (sua senha do cPanel)

### 2.2. Instalar Node.js (se não estiver instalado)

```bash
# Verificar se Node.js está instalado
node --version

# Se não estiver, instalar Node.js 18 via nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Recarregar shell
source ~/.bashrc

# Instalar Node.js 18
nvm install 18
nvm use 18
nvm alias default 18

# Verificar
node --version
npm --version
```

### 2.3. Instalar PostgreSQL

**Opção 1: Via cPanel (Recomendado)**
1. Acesse cPanel: https://presbiteriodoamazonas.org.br:2083
2. Vá em "PostgreSQL Database Wizard"
3. Crie banco: `wwpres_spa_prova`
4. Crie usuário: `wwpres_spa_user`
5. Senha forte (anote!)
6. Dê ALL PRIVILEGES

**Opção 2: Via SSH (se tiver acesso root)**
```bash
# Como root ou sudo
sudo -u postgres psql

CREATE DATABASE spa_prova;
CREATE USER spa_user WITH PASSWORD 'senha_forte_aqui';
GRANT ALL PRIVILEGES ON DATABASE spa_prova TO spa_user;
\q
```

### 2.4. Instalar PM2 (Process Manager)

```bash
npm install -g pm2
```

---

## Parte 3: Deploy da Aplicação

### 3.1. Clonar Repositório no VPS

```bash
# Ir para home
cd ~

# Criar diretório de aplicações
mkdir -p apps
cd apps

# Clonar repositório
git clone https://github.com/ricardomarqueslima/spa-prova-sistema.git

cd spa-prova-sistema
```

### 3.2. Instalar Dependências

```bash
cd backend
npm install --production
```

### 3.3. Configurar Variáveis de Ambiente

```bash
# Copiar exemplo
cp .env.example .env

# Editar com nano
nano .env
```

**Configure para PRODUÇÃO:**

```env
# Servidor
PORT=3000
NODE_ENV=production

# Banco de Dados
DB_HOST=localhost
DB_PORT=5432
DB_NAME=wwpres_spa_prova
DB_USER=wwpres_spa_user
DB_PASSWORD=SENHA_DO_BANCO_AQUI

# Sessão (gere uma nova chave!)
SESSION_SECRET=COLE_CHAVE_ALEATORIA_AQUI

# Google OAuth (crie novas credenciais para produção!)
GOOGLE_CLIENT_ID=seu-client-id-producao.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=seu-client-secret-producao
GOOGLE_CALLBACK_URL=https://presbiteriodoamazonas.org.br/auth/google/callback

# Admin
ADMIN_EMAIL=admin@presbiteriodoamazonas.org.br

# Frontend
FRONTEND_URL=https://presbiteriodoamazonas.org.br

# Domínio permitido (opcional)
ALLOWED_EMAIL_DOMAIN=presbiteriodoamazonas.org.br
```

**Gerar SESSION_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3.4. Atualizar Google OAuth para Produção

1. Acesse: https://console.cloud.google.com/
2. Vá no seu projeto "SPA Prova"
3. APIs & Services → Credentials
4. Edite o OAuth 2.0 Client

**Authorized JavaScript origins:**
```
https://presbiteriodoamazonas.org.br
```

**Authorized redirect URIs:**
```
https://presbiteriodoamazonas.org.br/auth/google/callback
```

### 3.5. Inicializar Banco de Dados

```bash
npm run init-db
```

**Anote as credenciais de admin exibidas!**

### 3.6. Iniciar Aplicação com PM2

```bash
# Iniciar com PM2
pm2 start server.js --name spa-prova

# Configurar para iniciar no boot
pm2 startup
pm2 save

# Ver logs
pm2 logs spa-prova

# Ver status
pm2 status
```

---

## Parte 4: Configurar Nginx/Apache

### Opção A: Via cPanel (Mais fácil)

1. **Acessar cPanel:** https://presbiteriodoamazonas.org.br:2083

2. **Ir em "Setup Node.js App":**
   - Application root: `apps/spa-prova-sistema/backend`
   - Application URL: `https://presbiteriodoamazonas.org.br`
   - Application startup file: `server.js`
   - Node.js version: 18.x

3. **Configurar proxy reverso no cPanel:**
   - Vá em "Apache Configuration" ou "Nginx Configuration"
   - Adicione proxy para porta 3000

### Opção B: Configurar Nginx Manualmente

Criar arquivo `/etc/nginx/sites-available/spa-prova`:

```nginx
server {
    listen 80;
    listen 443 ssl http2;

    server_name presbiteriodoamazonas.org.br www.presbiteriodoamazonas.org.br;

    # SSL (se tiver certificado)
    ssl_certificate /path/to/ssl/certificate.crt;
    ssl_certificate_key /path/to/ssl/private.key;

    # Backend API
    location /auth/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location /health {
        proxy_pass http://localhost:3000;
    }

    # Frontend (arquivos estáticos)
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

---

## Parte 5: Configurar SSL (HTTPS)

### Opção A: Via cPanel

1. cPanel → SSL/TLS Status
2. AutoSSL → Run AutoSSL (instala Let's Encrypt automaticamente)

### Opção B: Let's Encrypt via Certbot

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d presbiteriodoamazonas.org.br -d www.presbiteriodoamazonas.org.br
```

---

## Parte 6: Testar Aplicação

```bash
# Testar localmente no VPS
curl http://localhost:3000/health

# Testar externamente
curl https://presbiteriodoamazonas.org.br/health
```

**Acessar:**
- 🎓 Prova: https://presbiteriodoamazonas.org.br/exam.html
- 👨‍🏫 Admin: https://presbiteriodoamazonas.org.br/admin.html

---

## 📊 Comandos Úteis PM2

```bash
# Ver status
pm2 status

# Ver logs
pm2 logs spa-prova

# Reiniciar
pm2 restart spa-prova

# Parar
pm2 stop spa-prova

# Deletar
pm2 delete spa-prova

# Monitorar
pm2 monit
```

---

## 🔄 Atualizar Aplicação (Deploy Contínuo)

### Script de Deploy Automático

Crie `~/apps/deploy.sh`:

```bash
#!/bin/bash
cd ~/apps/spa-prova-sistema

echo "🔄 Atualizando código..."
git pull origin main

echo "📦 Instalando dependências..."
cd backend
npm install --production

echo "🔄 Reiniciando aplicação..."
pm2 restart spa-prova

echo "✅ Deploy concluído!"
pm2 logs spa-prova --lines 50
```

Tornar executável:
```bash
chmod +x ~/apps/deploy.sh
```

Usar:
```bash
~/apps/deploy.sh
```

---

## 🔒 Segurança

### Firewall

```bash
# Permitir apenas portas necessárias
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 22/tcp
sudo ufw enable
```

### Proteger .env

```bash
chmod 600 backend/.env
```

### Limitar acesso SSH

Edite `/etc/ssh/sshd_config`:
```
PermitRootLogin no
PasswordAuthentication no  # Usar apenas chave SSH
```

---

## 📊 Monitoramento

### Configurar PM2 Monitoring

```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### Backup Automático do Banco

Crie `~/apps/backup-db.sh`:

```bash
#!/bin/bash
BACKUP_DIR=~/backups
mkdir -p $BACKUP_DIR

DATE=$(date +%Y%m%d_%H%M%S)
PGPASSWORD='senha_do_banco' pg_dump -U wwpres_spa_user -h localhost wwpres_spa_prova > $BACKUP_DIR/spa_prova_$DATE.sql

# Manter apenas últimos 7 backups
ls -t $BACKUP_DIR/spa_prova_*.sql | tail -n +8 | xargs rm -f

echo "✅ Backup criado: spa_prova_$DATE.sql"
```

Agendar no cron (diariamente às 2h):
```bash
crontab -e

# Adicionar linha:
0 2 * * * /home/wwpres/apps/backup-db.sh
```

---

## 🐛 Troubleshooting

### Aplicação não inicia

```bash
# Ver logs
pm2 logs spa-prova --err

# Verificar porta
netstat -tlnp | grep 3000

# Testar manualmente
cd ~/apps/spa-prova-sistema/backend
node server.js
```

### Erro de banco de dados

```bash
# Testar conexão
psql -U wwpres_spa_user -h localhost -d wwpres_spa_prova

# Verificar .env
cat backend/.env | grep DB_
```

### Erro 502 Bad Gateway

```bash
# Verificar se backend está rodando
pm2 status

# Verificar configuração do proxy
sudo nginx -t
```

---

## ✅ Checklist Final

- [ ] Código enviado para GitHub
- [ ] VPS com Node.js e PostgreSQL instalados
- [ ] Repositório clonado no VPS
- [ ] Dependências instaladas
- [ ] .env configurado para produção
- [ ] Google OAuth atualizado para domínio real
- [ ] Banco de dados inicializado
- [ ] PM2 rodando a aplicação
- [ ] Nginx/Apache configurado
- [ ] SSL/HTTPS ativo
- [ ] Firewall configurado
- [ ] Backup automático agendado
- [ ] Teste completo: login de aluno e admin funcionando

---

## 📞 Suporte

Problemas? Entre em contato:
- Email: ricardo.marqueslima@gmail.com

---

**Sistema em produção! 🎉**
