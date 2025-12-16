# Configuração do Google OAuth 2.0

Este guia mostra como configurar a autenticação Google OAuth para o sistema de provas SPA.

## Pré-requisitos

- Conta Google
- Acesso ao [Google Cloud Console](https://console.cloud.google.com/)

## Passo a Passo

### 1. Criar Projeto no Google Cloud

1. Acesse https://console.cloud.google.com/
2. Clique em **"Select a project"** (topo da página)
3. Clique em **"NEW PROJECT"**
4. Preencha:
   - **Project name:** `SPA Prova Sistema`
   - **Organization:** (deixe em branco se não tiver)
5. Clique em **"CREATE"**

### 2. Ativar a Google+ API

1. No menu lateral, vá em **"APIs & Services"** → **"Library"**
2. Busque por **"Google+ API"**
3. Clique em **"ENABLE"**

### 3. Configurar Tela de Consentimento OAuth

1. No menu lateral, vá em **"APIs & Services"** → **"OAuth consent screen"**

2. Selecione:
   - **User Type:** `Internal` (se tiver Google Workspace) OU `External`
   - Clique em **"CREATE"**

3. **App information:**
   - **App name:** `Sistema de Provas SPA`
   - **User support email:** Selecione seu email
   - **App logo:** (opcional) faça upload do logo do SPA

4. **App domain:**
   - **Application home page:** `http://localhost:8080` (desenvolvimento)
   - **Authorized domains:** (deixe vazio em desenvolvimento)

5. **Developer contact information:**
   - **Email addresses:** Seu email

6. Clique em **"SAVE AND CONTINUE"**

7. **Scopes:**
   - Clique em **"ADD OR REMOVE SCOPES"**
   - Selecione:
     - ✅ `.../auth/userinfo.email`
     - ✅ `.../auth/userinfo.profile`
     - ✅ `openid`
   - Clique em **"UPDATE"**
   - Clique em **"SAVE AND CONTINUE"**

8. **Test users** (se for External):
   - Clique em **"ADD USERS"**
   - Adicione os emails dos alunos/professores que poderão usar o sistema
   - Clique em **"ADD"**
   - Clique em **"SAVE AND CONTINUE"**

9. Revise as informações e clique em **"BACK TO DASHBOARD"**

### 4. Criar Credenciais OAuth

1. No menu lateral, vá em **"APIs & Services"** → **"Credentials"**

2. Clique em **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**

3. Preencha:
   - **Application type:** `Web application`
   - **Name:** `SPA Prova Web Client`

4. **Authorized JavaScript origins:**
   - Clique em **"+ ADD URI"**
   - Adicione:
     ```
     http://localhost:8080
     http://localhost:3000
     ```

5. **Authorized redirect URIs:**
   - Clique em **"+ ADD URI"**
   - Adicione:
     ```
     http://localhost:3000/auth/google/callback
     ```

6. Clique em **"CREATE"**

### 5. Copiar Credenciais

1. Uma janela aparecerá com suas credenciais:
   - **Client ID:** Algo como `123456789-abcdefg.apps.googleusercontent.com`
   - **Client Secret:** Algo como `GOCSPX-abcdefghijklmnop`

2. **Copie estas credenciais** - você precisará delas!

3. Clique em **"OK"**

### 6. Configurar no Backend

1. Abra o arquivo `.env` no diretório `backend/`:

```bash
cd backend
nano .env
```

2. Cole suas credenciais:

```env
GOOGLE_CLIENT_ID=seu_client_id_aqui.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=seu_client_secret_aqui
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
```

3. Salve o arquivo (Ctrl+O, Enter, Ctrl+X no nano)

### 7. Testar a Configuração

1. Inicie o servidor:

```bash
npm run dev
```

2. Acesse http://localhost:8080/exam.html

3. Clique em "Entrar com Google"

4. Você deve ser redirecionado para a tela de login do Google

5. Após fazer login, deve voltar para a aplicação autenticado

## ⚠️ Observações Importantes

### Modo Development vs Production

**Development (localhost):**
```env
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
FRONTEND_URL=http://localhost:8080
```

**Production (domínio real):**
```env
GOOGLE_CALLBACK_URL=https://seu-dominio.com/auth/google/callback
FRONTEND_URL=https://seu-dominio.com
```

### Limitações do Modo "External - Testing"

Quando o app está em modo de teste:
- Apenas os emails adicionados em "Test users" podem fazer login
- Máximo de 100 usuários de teste
- A tela de consentimento mostra "This app isn't verified"

### Publicar o App (Produção)

Para permitir qualquer usuário Google fazer login:

1. Complete a verificação do app:
   - Vá em **"OAuth consent screen"**
   - Clique em **"PUBLISH APP"**

2. Para apps que solicitam dados sensíveis, você precisará:
   - Configurar um domínio próprio (não pode ser localhost)
   - Adicionar política de privacidade
   - Passar por processo de verificação do Google

## 🔒 Segurança

### Proteger suas credenciais

**NUNCA faça commit do arquivo `.env`!**

```bash
# Adicione ao .gitignore
echo ".env" >> .gitignore
```

### Regenerar credenciais comprometidas

Se suas credenciais vazarem:

1. Vá em **"Credentials"** no Google Cloud
2. Clique no nome do OAuth client
3. Clique em **"RESET SECRET"**
4. Atualize o `.env` com o novo secret

## 🌐 Configurar para Produção

Quando for colocar em produção:

### 1. Atualizar Authorized URIs

Vá em **"Credentials"** → Clique no client → **"EDIT"**

**Authorized JavaScript origins:**
```
https://seu-dominio.com
```

**Authorized redirect URIs:**
```
https://seu-dominio.com/auth/google/callback
```

### 2. Atualizar .env de Produção

```env
GOOGLE_CALLBACK_URL=https://seu-dominio.com/auth/google/callback
FRONTEND_URL=https://seu-dominio.com
NODE_ENV=production
```

### 3. Verificar SSL/HTTPS

⚠️ **IMPORTANTE:** Em produção, SEMPRE use HTTPS!

O Google OAuth exige HTTPS para domínios que não sejam localhost.

## 🆘 Troubleshooting

### Erro: "redirect_uri_mismatch"

**Causa:** A URL de callback não está autorizada

**Solução:**
1. Verifique se a URL em `GOOGLE_CALLBACK_URL` está exatamente igual no Google Cloud
2. Não esqueça de incluir `/auth/google/callback` no final
3. Verifique http vs https

### Erro: "Access blocked: This app's request is invalid"

**Causa:** Scopes não configurados ou app não publicado

**Solução:**
1. Verifique se os scopes estão configurados (passo 3.7)
2. Se o app estiver em teste, adicione seu email em "Test users"

### Erro: "invalid_client"

**Causa:** Client ID ou Secret incorretos

**Solução:**
1. Verifique se copiou as credenciais corretamente
2. Certifique-se de não ter espaços extras no `.env`
3. Regenere as credenciais se necessário

### Login funciona mas depois dá erro de sessão

**Causa:** SESSION_SECRET não configurada

**Solução:**
```bash
# Gere uma chave aleatória
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Cole no .env
SESSION_SECRET=chave_gerada_aqui
```

## 📚 Recursos Adicionais

- [Documentação oficial do Google OAuth](https://developers.google.com/identity/protocols/oauth2)
- [Passport.js Google Strategy](http://www.passportjs.org/packages/passport-google-oauth20/)
- [Google Cloud Console](https://console.cloud.google.com/)

## ✅ Checklist de Configuração

- [ ] Projeto criado no Google Cloud
- [ ] Google+ API ativada
- [ ] Tela de consentimento configurada
- [ ] Credenciais OAuth criadas
- [ ] JavaScript origins adicionadas
- [ ] Redirect URIs adicionadas
- [ ] Client ID e Secret copiados
- [ ] Arquivo .env configurado
- [ ] .env adicionado ao .gitignore
- [ ] Teste de login bem-sucedido

---

Se tiver problemas, entre em contato: ricardo.marqueslima@gmail.com
