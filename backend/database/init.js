require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, syncDatabase, User } = require('./models');

async function initializeDatabase() {
  console.log('🔧 Inicializando banco de dados...\n');

  try {
    // Testar conexão
    await sequelize.authenticate();
    console.log('✓ Conexão com banco de dados estabelecida com sucesso!');

    // Sincronizar modelos (criar tabelas)
    await syncDatabase({ force: false, alter: true });

    // Criar usuário admin padrão
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@spa.edu.br';
    const adminPassword = process.env.ADMIN_PASSWORD || 'SPA@admin2024';

    const existingAdmin = await User.findOne({ where: { email: adminEmail } });

    if (!existingAdmin) {
      await User.create({
        name: 'Administrador SPA',
        email: adminEmail,
        role: 'admin',
        isActive: true,
        picture: 'https://ui-avatars.com/api/?name=Admin&background=1a365d&color=fff&size=128'
      });

      console.log('\n✓ Usuário administrador criado com sucesso!');
      console.log('  Email:', adminEmail);
      console.log('  Senha padrão:', adminPassword);
      console.log('  ⚠️  IMPORTANTE: Altere a senha no primeiro acesso!\n');
    } else {
      console.log('\n✓ Usuário administrador já existe.');
    }

    console.log('\n🎉 Banco de dados inicializado com sucesso!\n');

    // Exibir resumo
    const userCount = await User.count();
    console.log('📊 Estatísticas:');
    console.log(`  - Usuários cadastrados: ${userCount}`);
    console.log('\n✅ Sistema pronto para uso!\n');

  } catch (error) {
    console.error('\n❌ Erro ao inicializar banco de dados:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  initializeDatabase();
}

module.exports = initializeDatabase;
