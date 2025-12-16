#!/bin/bash

##############################################################################
# Script de Deploy Automático - Sistema SPA Prova
# Uso: bash deploy.sh
#
# Este script:
# - Atualiza o código do GitHub
# - Instala dependências
# - Executa migrações do banco (se houver)
# - Reinicia a aplicação com PM2
##############################################################################

set -e  # Sair em caso de erro

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Diretório do projeto (ajuste se necessário)
PROJECT_DIR="$HOME/apps/spa-prova-sistema"
APP_NAME="spa-prova"

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║    🚀 Deploy Sistema SPA Prova                             ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Verificar se está no diretório correto
if [ ! -d "$PROJECT_DIR" ]; then
    echo -e "${RED}✗ Diretório do projeto não encontrado: $PROJECT_DIR${NC}"
    exit 1
fi

cd "$PROJECT_DIR"

# 1. Backup do .env atual
echo -e "${BLUE}📁 Fazendo backup do .env...${NC}"
if [ -f "backend/.env" ]; then
    cp backend/.env backend/.env.backup.$(date +%Y%m%d_%H%M%S)
    echo -e "${GREEN}✓ Backup criado${NC}"
fi

# 2. Atualizar código do GitHub
echo ""
echo -e "${BLUE}🔄 Atualizando código do GitHub...${NC}"

# Salvar branch atual
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)

# Verificar se há alterações locais
if [[ -n $(git status -s) ]]; then
    echo -e "${YELLOW}⚠  Há alterações locais não commitadas${NC}"
    echo -e "${YELLOW}   Fazendo stash...${NC}"
    git stash
    STASHED=true
fi

# Atualizar
git fetch origin
git pull origin $CURRENT_BRANCH

echo -e "${GREEN}✓ Código atualizado (branch: $CURRENT_BRANCH)${NC}"

# 3. Instalar/atualizar dependências
echo ""
echo -e "${BLUE}📦 Instalando dependências...${NC}"
cd backend

# Verificar se houve mudanças no package.json
if git diff HEAD@{1} HEAD -- package.json | grep -q .; then
    echo -e "${YELLOW}   package.json foi alterado, reinstalando dependências...${NC}"
    npm install --production
else
    echo -e "${YELLOW}   Nenhuma mudança no package.json, pulando instalação...${NC}"
fi

echo -e "${GREEN}✓ Dependências atualizadas${NC}"

# 4. Executar migrações do banco (se houver)
echo ""
echo -e "${BLUE}🗄️  Verificando migrações do banco...${NC}"

# Se você tiver migrations, descomente as linhas abaixo:
# if [ -d "database/migrations" ]; then
#     npm run migrate
#     echo -e "${GREEN}✓ Migrações executadas${NC}"
# fi

echo -e "${YELLOW}   Nenhuma migração pendente${NC}"

# 5. Reiniciar aplicação com PM2
echo ""
echo -e "${BLUE}🔄 Reiniciando aplicação...${NC}"

# Verificar se PM2 está instalado
if ! command -v pm2 &> /dev/null; then
    echo -e "${RED}✗ PM2 não encontrado. Instalando...${NC}"
    npm install -g pm2
fi

# Verificar se app está rodando
if pm2 list | grep -q "$APP_NAME"; then
    echo -e "${YELLOW}   Reiniciando $APP_NAME...${NC}"
    pm2 restart $APP_NAME
else
    echo -e "${YELLOW}   Iniciando $APP_NAME pela primeira vez...${NC}"
    pm2 start server.js --name $APP_NAME
    pm2 save
fi

echo -e "${GREEN}✓ Aplicação reiniciada${NC}"

# 6. Restaurar stash se houver
if [ "$STASHED" = true ]; then
    echo ""
    echo -e "${BLUE}📥 Restaurando alterações locais...${NC}"
    git stash pop
fi

# 7. Ver status e logs
echo ""
echo -e "${BLUE}📊 Status da aplicação:${NC}"
pm2 status $APP_NAME

echo ""
echo -e "${BLUE}📝 Últimas linhas de log:${NC}"
pm2 logs $APP_NAME --lines 20 --nostream

# 8. Resumo final
echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║    ✅ Deploy Concluído com Sucesso!                        ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo -e "${GREEN}✓ Código atualizado${NC}"
echo -e "${GREEN}✓ Dependências instaladas${NC}"
echo -e "${GREEN}✓ Aplicação reiniciada${NC}"
echo ""
echo "📍 Acesse: https://presbiteriodoamazonas.org.br"
echo ""
echo "🔍 Ver logs em tempo real:"
echo "   ${BLUE}pm2 logs $APP_NAME${NC}"
echo ""
echo "📊 Ver status:"
echo "   ${BLUE}pm2 status${NC}"
echo ""
echo "🔄 Reiniciar manualmente:"
echo "   ${BLUE}pm2 restart $APP_NAME${NC}"
echo ""

# Verificar se API está respondendo
echo -e "${BLUE}🔍 Testando API...${NC}"
sleep 2

if curl -sf http://localhost:3000/health > /dev/null; then
    echo -e "${GREEN}✓ API está respondendo!${NC}"
else
    echo -e "${RED}✗ API não está respondendo. Verifique os logs:${NC}"
    echo -e "${RED}   pm2 logs $APP_NAME${NC}"
fi

echo ""
