#!/usr/bin/env node

/**
 * Script para criar usuário administrador
 * Uso: node scripts/create-admin.js
 */

require('dotenv').config();
const readline = require('readline');
const { User, sequelize } = require('../database/models');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function createAdmin() {
  try {
    console.log('\n🔧 Criar Usuário Administrador\n');
    console.log('='.repeat(50));

    // Conectar ao banco
    await sequelize.authenticate();
    console.log('✓ Conectado ao banco de dados\n');

    // Coletar informações
    const name = await question('Nome completo do admin: ');
    const email = await question('Email do admin: ');

    // Verificar se já existe
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      console.log('\n⚠️  Usuário com este email já existe!');
      console.log(`   Nome: ${existing.name}`);
      console.log(`   Role: ${existing.role}`);
      console.log(`   Ativo: ${existing.isActive ? 'Sim' : 'Não'}\n`);

      const update = await question('Deseja atualizar para admin? (s/n): ');
      if (update.toLowerCase() === 's') {
        existing.role = 'admin';
        existing.isActive = true;
        existing.name = name;
        await existing.save();
        console.log('\n✅ Usuário atualizado para admin!\n');
      } else {
        console.log('\nOperação cancelada.\n');
      }
    } else {
      // Criar novo admin
      const admin = await User.create({
        name,
        email,
        role: 'admin',
        isActive: true,
        picture: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1a365d&color=fff&size=128`
      });

      console.log('\n✅ Administrador criado com sucesso!\n');
      console.log('='.repeat(50));
      console.log(`   Nome: ${admin.name}`);
      console.log(`   Email: ${admin.email}`);
      console.log(`   Role: ${admin.role}`);
      console.log('='.repeat(50));
      console.log('\n📝 Para fazer login:');
      console.log('   1. Acesse http://localhost:8080/admin.html');
      console.log(`   2. Faça login com o email: ${admin.email}`);
      console.log('   3. Use a conta Google associada a este email\n');
    }

  } catch (error) {
    console.error('\n❌ Erro:', error.message);
  } finally {
    rl.close();
    await sequelize.close();
    process.exit(0);
  }
}

createAdmin();
