# 📦 Enviar para GitHub - Guia Rápido

## Passo 1: Preparar Repositório Local

Abra o terminal no diretório do projeto:

```bash
cd '/Users/ricardomarquesdelima/Library/CloudStorage/GoogleDrive-ricardo.marqueslima@gmail.com/Meu Drive/Seminário PA/Disciplinas/Português/Português 2/Prova Final 2025/spa-prova-sistema'
```

Verificar se já tem git:
```bash
git status
```

Se não tiver, inicializar:
```bash
git init
```

## Passo 2: Adicionar Arquivos

```bash
# Adicionar todos os arquivos
git add .

# Verificar o que será commitado
git status
```

## Passo 3: Fazer Primeiro Commit

```bash
git commit -m "Initial commit: Sistema de Provas SPA v1.0

✨ Features:
- Backend Node.js com Express e PostgreSQL
- Autenticação Google OAuth 2.0
- Frontend completo para alunos e admin
- Sistema de auditoria e logs
- Banco de questões de Português
- Documentação completa

🔒 Segurança:
- Sessões criptografadas
- Proteção CSRF
- CORS configurado
- Validação de inputs
- Logs de auditoria

📚 Documentação:
- README completo
- Guias de instalação
- Tutorial OAuth
- Schema do banco de dados"
```

## Passo 4: Criar Repositório no GitHub

### Via Navegador:

1. Acesse: https://github.com/ricardomarqueslima

2. Clique no botão verde **"New"** ou **"+"** → **"New repository"**

3. Preencha:
   - **Repository name:** `spa-prova-sistema`
   - **Description:** `Sistema de Provas Online - Seminário Presbiteriano da Amazônia`
   - **Visibility:**
     - ✅ **Private** (recomendado - só você vê)
     - ⚪ Public (qualquer pessoa pode ver)

4. ❌ **NÃO marque** nenhuma das opções abaixo:
   - ❌ Add a README file
   - ❌ Add .gitignore
   - ❌ Choose a license

5. Clique em **"Create repository"**

### Via GitHub CLI (Alternativa):

```bash
# Se tiver gh CLI instalado
gh repo create spa-prova-sistema --private --source=. --remote=origin --push
```

## Passo 5: Conectar Local com GitHub

Após criar o repositório, copie a URL que aparece (algo como):
```
https://github.com/ricardomarqueslima/spa-prova-sistema.git
```

Execute:

```bash
# Adicionar remote
git remote add origin https://github.com/ricardomarqueslima/spa-prova-sistema.git

# Renomear branch para main
git branch -M main

# Enviar código
git push -u origin main
```

## Passo 6: Autenticação

### Opção A: HTTPS (Mais fácil)

Se pedir senha:
1. **Username:** `ricardomarqueslima`
2. **Password:** Use um **Personal Access Token** (NÃO a senha do GitHub)

**Criar Personal Access Token:**

1. GitHub → Clique na sua foto (canto superior direito)
2. Settings → Developer settings (final da barra lateral)
3. Personal access tokens → Tokens (classic)
4. **Generate new token** (classic)
5. Nota: `SPA Prova Deploy`
6. Expiration: `No expiration` ou `90 days`
7. Marque: ✅ **repo** (todas as opções dentro de repo)
8. Clique em **Generate token**
9. **COPIE O TOKEN** (só aparece uma vez!)
10. Use este token como senha

### Opção B: SSH (Mais seguro)

**Gerar chave SSH:**
```bash
ssh-keygen -t ed25519 -C "ricardo.marqueslima@gmail.com"
```

**Adicionar ao SSH agent:**
```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
```

**Copiar chave pública:**
```bash
cat ~/.ssh/id_ed25519.pub
```

**Adicionar no GitHub:**
1. GitHub → Settings → SSH and GPG keys
2. New SSH key
3. Cole a chave
4. Add SSH key

**Mudar remote para SSH:**
```bash
git remote set-url origin git@github.com:ricardomarqueslima/spa-prova-sistema.git
git push -u origin main
```

## ✅ Verificar se Funcionou

1. Acesse: https://github.com/ricardomarqueslima/spa-prova-sistema
2. Você deve ver todos os arquivos do projeto
3. O README.md deve estar sendo exibido

## 🔄 Comandos Git Úteis

```bash
# Ver status
git status

# Ver histórico
git log --oneline

# Ver remote configurado
git remote -v

# Fazer novo commit
git add .
git commit -m "Descrição das alterações"
git push

# Atualizar do GitHub
git pull

# Ver branches
git branch

# Criar nova branch
git checkout -b nome-da-branch
```

## 📝 Próximos Passos

Depois de enviar para o GitHub:
1. ✅ Código está salvo e versionado
2. 🚀 Seguir guia de deploy: `docs/DEPLOY_VPS.md`

---

## 🐛 Problemas Comuns

### Erro: "fatal: not a git repository"

```bash
git init
```

### Erro: "remote origin already exists"

```bash
git remote remove origin
git remote add origin https://github.com/ricardomarqueslima/spa-prova-sistema.git
```

### Erro: "Authentication failed"

- Certifique-se de usar o **Personal Access Token** como senha
- NÃO use a senha da sua conta GitHub

### Arquivos grandes sendo rejeitados

```bash
# Verificar tamanho
du -sh backend/node_modules

# Remover node_modules do git (já está no .gitignore)
git rm -r --cached backend/node_modules
git commit -m "Remove node_modules"
git push
```

### Senha sendo pedida toda hora (HTTPS)

```bash
# Salvar credenciais
git config --global credential.helper store

# Próximo push salvará suas credenciais
git push
```

---

**Código enviado com sucesso! 🎉**

Próximo passo → **Deploy no VPS**: `docs/DEPLOY_VPS.md`
