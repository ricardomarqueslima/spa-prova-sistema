# ✅ Checklist de Deploy

Use este checklist para garantir que todos os passos foram completados.

---

## 📦 GITHUB

### Preparação Local
- [ ] Terminal aberto no diretório do projeto
- [ ] Git inicializado (`git init`)
- [ ] Arquivos adicionados (`git add .`)
- [ ] Primeiro commit feito (`git commit`)

### Repositório GitHub
- [ ] Repositório criado em https://github.com/ricardomarqueslima
- [ ] Nome: `spa-prova-sistema`
- [ ] Visibility: Private
- [ ] Personal Access Token criado

### Envio
- [ ] Remote adicionado (`git remote add origin`)
- [ ] Branch renomeada para main (`git branch -M main`)
- [ ] Código enviado (`git push -u origin main`)
- [ ] ✅ Código visível no GitHub

---

## 🔐 GOOGLE OAUTH

### Console do Google
- [ ] Projeto criado ou acessado em https://console.cloud.google.com/
- [ ] Google+ API ativada
- [ ] OAuth consent screen configurado

### Credenciais de Produção
- [ ] OAuth Client criado/editado
- [ ] Authorized JavaScript origins configurado:
      `https://presbiteriodoamazonas.org.br`
- [ ] Authorized redirect URIs configurado:
      `https://presbiteriodoamazonas.org.br/auth/google/callback`
- [ ] Client ID copiado
- [ ] Client Secret copiado
- [ ] ✅ Credenciais anotadas em lugar seguro

---

## 🌐 VPS - PREPARAÇÃO

### Conexão
- [ ] SSH conectado: `ssh wwpres@162.240.158.3`
- [ ] Senha do VPS funcionando

### Node.js
- [ ] Node.js instalado (`node --version`)
- [ ] Versão 18 ou superior
- [ ] npm funcionando (`npm --version`)
- [ ] PM2 instalado (`pm2 --version`)

### PostgreSQL
- [ ] PostgreSQL acessível
- [ ] Banco criado: `wwpres_spa_prova`
- [ ] Usuário criado: `wwpres_spa_user`
- [ ] Senha do banco anotada
- [ ] Privilégios concedidos (ALL PRIVILEGES)
- [ ] Conexão testada: `psql -U wwpres_spa_user -d wwpres_spa_prova -h localhost`

---

## 📂 VPS - CÓDIGO

### Clone
- [ ] Diretório criado: `~/apps`
- [ ] Repositório clonado do GitHub
- [ ] Arquivos visíveis em `~/apps/spa-prova-sistema`

### Configuração
- [ ] Arquivo .env criado em `backend/`
- [ ] DB_HOST configurado (localhost)
- [ ] DB_NAME configurado (wwpres_spa_prova)
- [ ] DB_USER configurado (wwpres_spa_user)
- [ ] DB_PASSWORD configurado
- [ ] SESSION_SECRET gerado e configurado
- [ ] GOOGLE_CLIENT_ID configurado
- [ ] GOOGLE_CLIENT_SECRET configurado
- [ ] GOOGLE_CALLBACK_URL configurado (HTTPS!)
- [ ] ADMIN_EMAIL configurado
- [ ] FRONTEND_URL configurado (HTTPS!)
- [ ] ✅ Arquivo .env completo e salvo

### Instalação
- [ ] Dependências instaladas: `npm install --production`
- [ ] Sem erros na instalação
- [ ] Banco inicializado: `npm run init-db`
- [ ] Credenciais de admin exibidas e anotadas

---

## 🚀 VPS - APLICAÇÃO

### PM2
- [ ] Aplicação iniciada: `pm2 start server.js --name spa-prova`
- [ ] Status verde: `pm2 status`
- [ ] Sem erros: `pm2 logs spa-prova`
- [ ] Startup configurado: `pm2 startup`
- [ ] Configuração salva: `pm2 save`

### Teste Local
- [ ] Health check funciona: `curl http://localhost:3000/health`
- [ ] Resposta JSON com "healthy"
- [ ] ✅ Backend rodando no VPS

---

## 🌍 WEB SERVER

### Proxy Reverso (escolha uma opção)

**Opção A: cPanel**
- [ ] cPanel acessado
- [ ] "Setup Node.js App" configurado
- [ ] Application root: `apps/spa-prova-sistema/backend`
- [ ] Application URL: domínio correto
- [ ] App criada/startada

**Opção B: Nginx Manual**
- [ ] Arquivo criado: `/etc/nginx/sites-available/spa-prova`
- [ ] Proxy configurado para /auth, /api, /health
- [ ] Root configurado para frontend
- [ ] Symlink criado: `/etc/nginx/sites-enabled/`
- [ ] Configuração testada: `sudo nginx -t`
- [ ] Nginx recarregado: `sudo systemctl reload nginx`

### Firewall
- [ ] Porta 80 aberta (HTTP)
- [ ] Porta 443 aberta (HTTPS)
- [ ] Porta 22 aberta (SSH)

---

## 🔒 SSL/HTTPS

**Escolha uma opção:**

### Opção A: AutoSSL (cPanel)
- [ ] cPanel → SSL/TLS Status
- [ ] AutoSSL executado
- [ ] Certificado instalado

### Opção B: Certbot
- [ ] Certbot instalado
- [ ] Certificado gerado: `sudo certbot --nginx -d presbiteriodoamazonas.org.br`
- [ ] Auto-renovação configurada

### Verificação
- [ ] HTTPS funciona: `https://presbiteriodoamazonas.org.br`
- [ ] Sem avisos de segurança no navegador
- [ ] ✅ SSL ativo

---

## ✅ TESTES FINAIS

### API
- [ ] Health check externo: `curl https://presbiteriodoamazonas.org.br/health`
- [ ] Resposta JSON com status "healthy"

### Frontend
- [ ] Página de prova carrega: `https://presbiteriodoamazonas.org.br/exam.html`
- [ ] Página de admin carrega: `https://presbiteriodoamazonas.org.br/admin.html`
- [ ] Sem erros no console do navegador (F12)

### Autenticação
- [ ] Botão "Entrar com Google" funciona
- [ ] Redirecionamento para Google funciona
- [ ] Callback funciona (volta para o sistema)
- [ ] Usuário fica autenticado

### Fluxo Completo de Aluno
- [ ] Login com Google bem-sucedido
- [ ] Prova carrega com 16 questões
- [ ] Timer de 2 horas aparece
- [ ] Responder questões funciona
- [ ] Progresso atualiza
- [ ] Finalizar prova funciona
- [ ] Gabarito aparece
- [ ] Nota calculada corretamente

### Fluxo Completo de Admin
- [ ] Login com email de admin
- [ ] Dashboard carrega
- [ ] Estatísticas aparecem
- [ ] Tabela de resultados carrega
- [ ] Busca funciona
- [ ] Exportação CSV funciona
- [ ] Exportação JSON funciona

---

## 🔧 MANUTENÇÃO

### Backup
- [ ] Script de backup criado
- [ ] Backup testado manualmente
- [ ] Cron configurado (opcional)
- [ ] Localização de backups anotada

### Monitoramento
- [ ] `pm2 logs` verificado
- [ ] `pm2 status` OK
- [ ] Logs sem erros críticos

### Documentação
- [ ] Credenciais de admin anotadas
- [ ] Senha do banco anotada
- [ ] Google OAuth credentials anotadas
- [ ] SESSION_SECRET anotada
- [ ] Localização de backups anotada

---

## 🎉 DEPLOY COMPLETO!

- [ ] ✅ Todos os itens acima completados
- [ ] ✅ Sistema acessível em: https://presbiteriodoamazonas.org.br
- [ ] ✅ Login de alunos funcionando
- [ ] ✅ Login de admin funcionando
- [ ] ✅ Prova funcionando end-to-end
- [ ] ✅ Painel admin funcionando

---

## 📝 NOTAS

**Data do Deploy:** _________________

**Versão:** 1.0.0

**Problemas Encontrados:**
- _______________________________________
- _______________________________________
- _______________________________________

**Soluções Aplicadas:**
- _______________________________________
- _______________________________________
- _______________________________________

**Próximas Ações:**
- [ ] Adicionar mais questões
- [ ] Personalizar visual
- [ ] Configurar backup automático
- [ ] Monitorar por 24h
- [ ] Treinar professores

---

**Sistema em Produção! 🚀**

Data: ____________
Por: Ricardo Marques de Lima
Email: ricardo.marqueslima@gmail.com
