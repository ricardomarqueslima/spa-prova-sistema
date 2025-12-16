# Documentação do Banco de Dados

Sistema de gerenciamento de provas online usando PostgreSQL e Sequelize ORM.

## Diagrama ER

```
┌─────────────────┐
│     users       │
├─────────────────┤
│ id (PK)         │◄───────┐
│ googleId        │        │
│ name            │        │
│ email (UNIQUE)  │        │
│ picture         │        │
│ role            │        │
│ isActive        │        │
│ lastLogin       │        │
│ createdAt       │        │
│ updatedAt       │        │
└─────────────────┘        │
                           │
                           │
                    ┌──────┴──────────┐
                    │                 │
         ┌──────────▼──────────┐  ┌──▼─────────────┐
         │  exam_attempts      │  │  audit_logs    │
         ├─────────────────────┤  ├────────────────┤
         │ id (PK)             │  │ id (PK)        │
         │ userId (FK)         │  │ userId (FK)    │
         │ startTime           │  │ action         │
         │ endTime             │  │ resource       │
         │ timeUsed            │  │ details (JSON) │
         │ answers (JSONB)     │  │ ipAddress      │
         │ questionOrder (JSONB)│ │ userAgent      │
         │ score               │  │ success        │
         │ totalQuestions      │  │ errorMessage   │
         │ percentage          │  │ createdAt      │
         │ status              │  └────────────────┘
         │ ipAddress           │
         │ userAgent           │
         │ createdAt           │
         │ updatedAt           │
         └─────────────────────┘
```

## Tabelas

### 1. users

Armazena informações dos usuários (alunos e administradores).

| Coluna      | Tipo         | Descrição                                      | Constraints           |
|-------------|--------------|------------------------------------------------|-----------------------|
| id          | UUID         | Identificador único do usuário                 | PRIMARY KEY           |
| googleId    | VARCHAR      | ID do usuário no Google                        | UNIQUE                |
| name        | VARCHAR      | Nome completo do usuário                       | NOT NULL              |
| email       | VARCHAR      | Email do usuário                               | UNIQUE, NOT NULL      |
| picture     | VARCHAR      | URL da foto de perfil                          |                       |
| role        | ENUM         | Papel do usuário: 'student', 'admin'           | NOT NULL, DEFAULT: 'student' |
| isActive    | BOOLEAN      | Se o usuário está ativo                        | DEFAULT: true         |
| lastLogin   | TIMESTAMP    | Data/hora do último login                      |                       |
| createdAt   | TIMESTAMP    | Data/hora de criação                           | AUTO                  |
| updatedAt   | TIMESTAMP    | Data/hora de atualização                       | AUTO                  |

**Índices:**
- UNIQUE: email, googleId

**Exemplo:**
```sql
SELECT * FROM users WHERE role = 'student' AND isActive = true;
```

---

### 2. exam_attempts

Registra todas as tentativas de prova dos usuários.

| Coluna          | Tipo         | Descrição                                      | Constraints           |
|-----------------|--------------|------------------------------------------------|-----------------------|
| id              | UUID         | Identificador único da tentativa               | PRIMARY KEY           |
| userId          | UUID         | Referência ao usuário                          | FOREIGN KEY, NOT NULL |
| startTime       | TIMESTAMP    | Data/hora de início da prova                   | NOT NULL, DEFAULT: NOW |
| endTime         | TIMESTAMP    | Data/hora de finalização                       |                       |
| timeUsed        | INTEGER      | Tempo usado em segundos                        |                       |
| answers         | JSONB        | Respostas do aluno: {questionId: answer}       | DEFAULT: {}           |
| questionOrder   | JSONB        | Ordem das questões embaralhadas                |                       |
| score           | INTEGER      | Pontuação obtida (0-16)                        |                       |
| totalQuestions  | INTEGER      | Total de questões na prova                     | DEFAULT: 16           |
| percentage      | DECIMAL(5,2) | Porcentagem de acerto                          |                       |
| status          | ENUM         | Status: 'in_progress', 'completed', 'expired'  | DEFAULT: 'in_progress'|
| ipAddress       | VARCHAR      | Endereço IP do aluno                           |                       |
| userAgent       | TEXT         | User agent do navegador                        |                       |
| createdAt       | TIMESTAMP    | Data/hora de criação                           | AUTO                  |
| updatedAt       | TIMESTAMP    | Data/hora de atualização                       | AUTO                  |

**Índices:**
- userId
- status
- createdAt

**Relacionamentos:**
- `userId` → `users.id` (ON DELETE CASCADE)

**Exemplo de answers (JSONB):**
```json
{
  "1": "D",
  "2": "C",
  "3": "B",
  "4": "C",
  ...
}
```

**Exemplo de questionOrder (JSONB):**
```json
[
  {"id": 7, "type": "Coordenada", ...},
  {"id": 3, "type": "Coordenada", ...},
  {"id": 15, "type": "Sub. Adverbial", ...},
  ...
]
```

**Consultas comuns:**
```sql
-- Obter tentativas em andamento
SELECT * FROM exam_attempts
WHERE status = 'in_progress' AND userId = 'uuid-do-usuario';

-- Obter estatísticas de um aluno
SELECT score, percentage, timeUsed
FROM exam_attempts
WHERE userId = 'uuid-do-usuario' AND status = 'completed';

-- Média geral da turma
SELECT AVG(percentage) as media_geral
FROM exam_attempts
WHERE status = 'completed';
```

---

### 3. audit_logs

Registra todas as ações realizadas no sistema para auditoria.

| Coluna        | Tipo         | Descrição                                      | Constraints           |
|---------------|--------------|------------------------------------------------|-----------------------|
| id            | UUID         | Identificador único do log                     | PRIMARY KEY           |
| userId        | UUID         | Referência ao usuário (NULL se não autenticado)| FOREIGN KEY           |
| action        | VARCHAR      | Tipo de ação realizada                         | NOT NULL              |
| resource      | VARCHAR      | Recurso afetado                                |                       |
| details       | JSONB        | Detalhes adicionais da ação                    |                       |
| ipAddress     | VARCHAR      | Endereço IP de origem                          |                       |
| userAgent     | TEXT         | User agent do navegador                        |                       |
| success       | BOOLEAN      | Se a ação foi bem-sucedida                     | DEFAULT: true         |
| errorMessage  | TEXT         | Mensagem de erro (se houver)                   |                       |
| createdAt     | TIMESTAMP    | Data/hora da ação                              | AUTO                  |

**Índices:**
- userId
- action
- createdAt
- ipAddress

**Relacionamentos:**
- `userId` → `users.id` (ON DELETE SET NULL)

**Tipos de ações (action):**
- `login` - Login bem-sucedido
- `logout` - Logout
- `login_attempt_denied` - Tentativa de login negada
- `start_exam` - Início de prova
- `submit_exam` - Finalização de prova
- `view_stats` - Visualização de estatísticas (admin)
- `view_all_results` - Visualização de resultados (admin)
- `export_results` - Exportação de dados (admin)
- `toggle_user_status` - Ativação/desativação de usuário (admin)
- `unauthorized_access_attempt` - Tentativa de acesso não autenticado
- `forbidden_access_attempt` - Tentativa de acesso sem permissão

**Exemplo de details (JSONB):**
```json
{
  "method": "google_oauth",
  "path": "/api/exam/start",
  "body": {"attemptId": "uuid"},
  "reason": "domain_not_allowed"
}
```

**Consultas comuns:**
```sql
-- Logs de um usuário específico
SELECT * FROM audit_logs
WHERE userId = 'uuid-do-usuario'
ORDER BY createdAt DESC
LIMIT 50;

-- Tentativas de login falhadas
SELECT * FROM audit_logs
WHERE action = 'login_attempt_denied'
AND success = false
ORDER BY createdAt DESC;

-- Ações administrativas
SELECT al.*, u.name, u.email
FROM audit_logs al
LEFT JOIN users u ON al.userId = u.id
WHERE al.resource = 'admin'
ORDER BY al.createdAt DESC;

-- Atividade por IP
SELECT ipAddress, COUNT(*) as total_actions
FROM audit_logs
GROUP BY ipAddress
ORDER BY total_actions DESC;
```

---

## Tipos ENUM

### user.role
- `student` - Aluno
- `admin` - Administrador

### exam_attempt.status
- `in_progress` - Prova em andamento
- `completed` - Prova finalizada
- `expired` - Tempo esgotado

---

## Queries Úteis

### Estatísticas Gerais

```sql
-- Total de alunos que completaram a prova
SELECT COUNT(DISTINCT userId) as total_alunos
FROM exam_attempts
WHERE status = 'completed';

-- Média geral da turma
SELECT ROUND(AVG(percentage), 2) as media_geral
FROM exam_attempts
WHERE status = 'completed';

-- Maior nota
SELECT MAX(score) as maior_nota
FROM exam_attempts
WHERE status = 'completed';

-- Tempo médio de prova (em minutos)
SELECT ROUND(AVG(timeUsed) / 60, 0) as tempo_medio_minutos
FROM exam_attempts
WHERE status = 'completed';
```

### Ranking de Alunos

```sql
SELECT
  u.name,
  u.email,
  ea.score,
  ea.percentage,
  ROUND(ea.timeUsed / 60, 0) as tempo_minutos,
  ea.endTime
FROM exam_attempts ea
JOIN users u ON ea.userId = u.id
WHERE ea.status = 'completed'
ORDER BY ea.score DESC, ea.timeUsed ASC;
```

### Distribuição de Notas

```sql
SELECT
  CASE
    WHEN percentage >= 80 THEN 'Excelente (80-100%)'
    WHEN percentage >= 60 THEN 'Bom (60-79%)'
    ELSE 'Precisa Melhorar (0-59%)'
  END as desempenho,
  COUNT(*) as quantidade,
  ROUND(AVG(percentage), 2) as media_percentual
FROM exam_attempts
WHERE status = 'completed'
GROUP BY desempenho
ORDER BY media_percentual DESC;
```

### Usuários Inativos

```sql
SELECT
  id,
  name,
  email,
  lastLogin,
  createdAt
FROM users
WHERE isActive = false;
```

### Logs de Segurança

```sql
-- Tentativas de acesso suspeitas
SELECT
  ipAddress,
  COUNT(*) as tentativas,
  MAX(createdAt) as ultima_tentativa
FROM audit_logs
WHERE success = false
GROUP BY ipAddress
HAVING COUNT(*) > 5
ORDER BY tentativas DESC;
```

---

## Backup e Restore

### Backup do Banco

```bash
# Backup completo
pg_dump -U postgres -d spa_prova -F c -f backup_spa_prova_$(date +%Y%m%d).dump

# Backup apenas dados (sem schema)
pg_dump -U postgres -d spa_prova --data-only -F c -f backup_data_$(date +%Y%m%d).dump

# Backup SQL plain text
pg_dump -U postgres -d spa_prova > backup_spa_prova_$(date +%Y%m%d).sql
```

### Restore

```bash
# Restore de dump binário
pg_restore -U postgres -d spa_prova -c backup_spa_prova.dump

# Restore de SQL
psql -U postgres -d spa_prova < backup_spa_prova.sql
```

---

## Manutenção

### Limpar Logs Antigos

```sql
-- Manter apenas logs dos últimos 90 dias
DELETE FROM audit_logs
WHERE createdAt < NOW() - INTERVAL '90 days';
```

### Vacuum e Análise

```sql
-- Otimizar tabelas
VACUUM ANALYZE users;
VACUUM ANALYZE exam_attempts;
VACUUM ANALYZE audit_logs;
```

### Verificar Tamanho das Tabelas

```sql
SELECT
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

---

## Migrações

Para criar novas migrações:

```bash
# Criar nova migração
npx sequelize-cli migration:generate --name add-new-field

# Executar migrações
npx sequelize-cli db:migrate

# Reverter última migração
npx sequelize-cli db:migrate:undo
```

---

## Segurança

### Permissões Recomendadas

```sql
-- Criar usuário dedicado para a aplicação
CREATE USER spa_app WITH PASSWORD 'senha_forte_aqui';

-- Conceder permissões necessárias
GRANT CONNECT ON DATABASE spa_prova TO spa_app;
GRANT USAGE ON SCHEMA public TO spa_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO spa_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO spa_app;

-- Evitar que o app crie/delete tabelas
REVOKE CREATE ON SCHEMA public FROM spa_app;
```

### Criptografia de Dados Sensíveis

Dados sensíveis já são tratados:
- ✅ Senhas não são armazenadas (OAuth)
- ✅ Sessões criptografadas
- ✅ Logs de auditoria completos
- ✅ HTTPS em produção (recomendado)

---

**Última atualização:** Dezembro 2024
