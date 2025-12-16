#!/bin/bash

# Script de configuração automática do Sistema SPA Prova
# Autor: Ricardo Marques de Lima
# Uso: bash scripts/setup.sh

set -e  # Sair em caso de erro

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║    Sistema de Provas Online - SPA                          ║"
echo "║    Setup Automático                                        ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Funções auxiliares
print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_info() {
    echo -e "${BLUE}ℹ${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# Verificar Node.js
echo ""
echo "1️⃣  Verificando pré-requisitos..."
echo ""

if ! command -v node &> /dev/null; then
    print_error "Node.js não encontrado!"
    echo "   Instale em: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js versão 18+ é necessário (atual: $(node -v))"
    exit 1
fi

print_success "Node.js $(node -v) instalado"

# Verificar PostgreSQL
if ! command -v psql &> /dev/null; then
    print_error "PostgreSQL não encontrado!"
    echo "   Instale em: https://www.postgresql.org/download/"
    exit 1
fi

print_success "PostgreSQL $(psql --version | awk '{print $3}') instalado"

# Verificar se está no diretório correto
if [ ! -f "package.json" ]; then
    print_error "Execute este script do diretório backend/"
    exit 1
fi

# Instalar dependências
echo ""
echo "2️⃣  Instalando dependências..."
echo ""

npm install --silent

print_success "Dependências instaladas"

# Criar arquivo .env se não existir
echo ""
echo "3️⃣  Configurando variáveis de ambiente..."
echo ""

if [ -f ".env" ]; then
    print_warning "Arquivo .env já existe. Backup criado em .env.backup"
    cp .env .env.backup
fi

# Gerar SESSION_SECRET
SESSION_SECRET=$(node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")

# Coletar informações do usuário
read -p "Host do PostgreSQL [localhost]: " DB_HOST
DB_HOST=${DB_HOST:-localhost}

read -p "Porta do PostgreSQL [5432]: " DB_PORT
DB_PORT=${DB_PORT:-5432}

read -p "Nome do banco de dados [spa_prova]: " DB_NAME
DB_NAME=${DB_NAME:-spa_prova}

read -p "Usuário do PostgreSQL [postgres]: " DB_USER
DB_USER=${DB_USER:-postgres}

read -sp "Senha do PostgreSQL: " DB_PASSWORD
echo ""

read -p "Email do administrador [admin@spa.edu.br]: " ADMIN_EMAIL
ADMIN_EMAIL=${ADMIN_EMAIL:-admin@spa.edu.br}

echo ""
print_info "Para configurar Google OAuth, siga o guia em docs/GOOGLE_OAUTH_SETUP.md"
read -p "Google Client ID: " GOOGLE_CLIENT_ID
read -p "Google Client Secret: " GOOGLE_CLIENT_SECRET

# Criar arquivo .env
cat > .env << EOF
# Configuração do Servidor
PORT=3000
NODE_ENV=development

# Banco de Dados PostgreSQL
DB_HOST=$DB_HOST
DB_PORT=$DB_PORT
DB_NAME=$DB_NAME
DB_USER=$DB_USER
DB_PASSWORD=$DB_PASSWORD

# Sessão (gerada automaticamente)
SESSION_SECRET=$SESSION_SECRET

# Google OAuth 2.0
GOOGLE_CLIENT_ID=$GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET=$GOOGLE_CLIENT_SECRET
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# Admin
ADMIN_EMAIL=$ADMIN_EMAIL

# Frontend URL (para CORS)
FRONTEND_URL=http://localhost:8080

# Domínio permitido para login (opcional - deixe vazio para permitir qualquer email Google)
ALLOWED_EMAIL_DOMAIN=
EOF

print_success "Arquivo .env criado"

# Criar banco de dados
echo ""
echo "4️⃣  Criando banco de dados..."
echo ""

PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -tc "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" | grep -q 1 || \
PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -c "CREATE DATABASE $DB_NAME"

if [ $? -eq 0 ]; then
    print_success "Banco de dados '$DB_NAME' criado/verificado"
else
    print_error "Erro ao criar banco de dados"
    exit 1
fi

# Inicializar banco de dados
echo ""
echo "5️⃣  Inicializando tabelas e dados..."
echo ""

npm run init-db

if [ $? -eq 0 ]; then
    print_success "Banco de dados inicializado"
else
    print_error "Erro ao inicializar banco de dados"
    exit 1
fi

# Resumo
echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║    ✅ Configuração Concluída com Sucesso!                  ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo "📋 Informações do Sistema:"
echo "   • Banco: $DB_NAME @ $DB_HOST:$DB_PORT"
echo "   • Admin: $ADMIN_EMAIL"
echo "   • API: http://localhost:3000"
echo "   • Frontend: http://localhost:8080"
echo ""
echo "🚀 Próximos passos:"
echo ""
echo "   1. Iniciar o backend:"
echo "      ${GREEN}npm run dev${NC}"
echo ""
echo "   2. Em outro terminal, iniciar o frontend:"
echo "      ${GREEN}cd ../frontend${NC}"
echo "      ${GREEN}npx http-server -p 8080 --cors${NC}"
echo ""
echo "   3. Acessar o sistema:"
echo "      • Prova: ${BLUE}http://localhost:8080/exam.html${NC}"
echo "      • Admin: ${BLUE}http://localhost:8080/admin.html${NC}"
echo ""
echo "📚 Documentação:"
echo "   • README: ../README.md"
echo "   • Google OAuth: ../docs/GOOGLE_OAUTH_SETUP.md"
echo "   • Início Rápido: ../docs/QUICKSTART.md"
echo ""
echo "🆘 Suporte: ricardo.marqueslima@gmail.com"
echo ""
