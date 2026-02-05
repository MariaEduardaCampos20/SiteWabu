-- -- ============================================
-- -- BANCO DE DADOS NEXA
-- -- Sistema de Cadastro de Usuários
-- -- ============================================

-- -- Criar banco de dados
-- CREATE DATABASE IF NOT EXISTS nexa_db
-- CHARACTER SET utf8mb4
-- COLLATE utf8mb4_unicode_ci;

-- USE nexa_db;

-- -- ============================================
-- -- TABELA DE USUÁRIOS
-- -- ============================================

-- CREATE TABLE IF NOT EXISTS usuarios (
--     id INT AUTO_INCREMENT PRIMARY KEY,
--     nome_completo VARCHAR(255) NOT NULL,
--     email VARCHAR(255) NOT NULL UNIQUE,
--     telefone VARCHAR(20) NOT NULL,
--     empresa VARCHAR(255) NOT NULL,
--     cargo VARCHAR(100) NOT NULL,
--     interesse VARCHAR(100) NOT NULL,
--     senha_hash VARCHAR(255) NOT NULL,
--     newsletter BOOLEAN DEFAULT FALSE,
--     ip_cadastro VARCHAR(45),
--     user_agent TEXT,
--     data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--     ativo BOOLEAN DEFAULT TRUE,
--     email_verificado BOOLEAN DEFAULT FALSE,
    
--     INDEX idx_email (email),
--     INDEX idx_data_cadastro (data_cadastro),
--     INDEX idx_ativo (ativo)
-- ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -- ============================================
-- -- TABELA DE AGENDAMENTOS
-- -- ============================================

-- CREATE TABLE IF NOT EXISTS agendamentos (
--     id INT AUTO_INCREMENT PRIMARY KEY,
--     nome_completo VARCHAR(255) NOT NULL,
--     email VARCHAR(255) NOT NULL,
--     telefone VARCHAR(20),
--     data_preferida DATE NOT NULL,
--     horario VARCHAR(20) NOT NULL,
--     mensagem TEXT,
--     status ENUM('pendente', 'confirmado', 'cancelado', 'realizado') DEFAULT 'pendente',
--     ip_origem VARCHAR(45),
--     data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
--     INDEX idx_email (email),
--     INDEX idx_data_preferida (data_preferida),
--     INDEX idx_status (status)
-- ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -- ============================================
-- -- TABELA DE LOGS DE ATIVIDADES
-- -- ============================================

-- CREATE TABLE IF NOT EXISTS logs_atividades (
--     id INT AUTO_INCREMENT PRIMARY KEY,
--     tipo VARCHAR(50) NOT NULL,
--     descricao TEXT,
--     usuario_id INT NULL,
--     ip VARCHAR(45),
--     user_agent TEXT,
--     dados_extras JSON,
--     data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
--     FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
--     INDEX idx_tipo (tipo),
--     INDEX idx_usuario_id (usuario_id),
--     INDEX idx_data_criacao (data_criacao)
-- ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -- ============================================
-- -- TABELA DE TOKENS DE VERIFICAÇÃO
-- -- ============================================

-- CREATE TABLE IF NOT EXISTS tokens_verificacao (
--     id INT AUTO_INCREMENT PRIMARY KEY,
--     usuario_id INT NOT NULL,
--     token VARCHAR(64) NOT NULL UNIQUE,
--     tipo ENUM('email', 'senha') NOT NULL,
--     expira_em TIMESTAMP NOT NULL,
--     usado BOOLEAN DEFAULT FALSE,
--     data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
--     FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
--     INDEX idx_token (token),
--     INDEX idx_expira_em (expira_em)
-- ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -- ============================================
-- -- VIEWS ÚTEIS
-- -- ============================================

-- -- View de usuários ativos
-- CREATE OR REPLACE VIEW usuarios_ativos AS
-- SELECT 
--     id,
--     nome_completo,
--     email,
--     telefone,
--     empresa,
--     cargo,
--     interesse,
--     newsletter,
--     data_cadastro,
--     email_verificado
-- FROM usuarios
-- WHERE ativo = TRUE;

-- -- View de estatísticas de cadastro
-- CREATE OR REPLACE VIEW estatisticas_cadastro AS
-- SELECT 
--     DATE(data_cadastro) as data,
--     COUNT(*) as total_cadastros,
--     SUM(CASE WHEN newsletter = TRUE THEN 1 ELSE 0 END) as com_newsletter,
--     SUM(CASE WHEN email_verificado = TRUE THEN 1 ELSE 0 END) as emails_verificados
-- FROM usuarios
-- GROUP BY DATE(data_cadastro)
-- ORDER BY data DESC;

-- -- ============================================
-- -- DADOS DE EXEMPLO (OPCIONAL)
-- -- ============================================

-- -- Inserir usuário de teste (senha: Teste123)
-- INSERT INTO usuarios (
--     nome_completo, 
--     email, 
--     telefone, 
--     empresa, 
--     cargo, 
--     interesse, 
--     senha_hash,
--     newsletter,
--     email_verificado
-- ) VALUES (
--     'Maria Silva',
--     'maria.silva@exemplo.com',
--     '(11) 98765-4321',
--     'Tech Solutions',
--     'CEO/Fundador',
--     'Automação de Processos',
--     '$2y$10$YourHashedPasswordHere',
--     TRUE,
--     TRUE
-- );

-- -- ============================================
-- -- PROCEDURES ÚTEIS
-- -- ============================================

-- -- Procedure para limpar tokens expirados
-- DELIMITER //
-- CREATE PROCEDURE limpar_tokens_expirados()
-- BEGIN
--     DELETE FROM tokens_verificacao
--     WHERE expira_em < NOW() OR usado = TRUE;
-- END //
-- DELIMITER ;

-- -- Procedure para obter estatísticas
-- DELIMITER //
-- CREATE PROCEDURE obter_estatisticas()
-- BEGIN
--     SELECT 
--         (SELECT COUNT(*) FROM usuarios WHERE ativo = TRUE) as total_usuarios,
--         (SELECT COUNT(*) FROM usuarios WHERE DATE(data_cadastro) = CURDATE()) as cadastros_hoje,
--         (SELECT COUNT(*) FROM agendamentos WHERE status = 'pendente') as agendamentos_pendentes,
--         (SELECT COUNT(*) FROM usuarios WHERE newsletter = TRUE) as inscritos_newsletter;
-- END //
-- DELIMITER ;

-- -- ============================================
-- -- EVENTO PARA LIMPEZA AUTOMÁTICA
-- -- ============================================

-- -- Ativar eventos
-- SET GLOBAL event_scheduler = ON;

-- -- Criar evento para limpar tokens expirados diariamente
-- CREATE EVENT IF NOT EXISTS limpar_tokens_diario
-- ON SCHEDULE EVERY 1 DAY
-- STARTS CURRENT_TIMESTAMP
-- DO
--     CALL limpar_tokens_expirados();

-- -- ============================================
-- -- PERMISSÕES (OPCIONAL - PARA PRODUÇÃO)
-- -- ============================================

-- -- Criar usuário específico para a aplicação
-- -- CREATE USER 'nexa_app'@'localhost' IDENTIFIED BY 'senha_segura_aqui';
-- -- GRANT SELECT, INSERT, UPDATE ON nexa_db.* TO 'nexa_app'@'localhost';
-- -- FLUSH PRIVILEGES;

-- -- ============================================
-- -- ÍNDICES ADICIONAIS PARA PERFORMANCE
-- -- ============================================

-- -- Índice composto para buscas frequentes
-- CREATE INDEX idx_email_ativo ON usuarios(email, ativo);
-- CREATE INDEX idx_data_status ON agendamentos(data_preferida, status);

-- -- ============================================
-- -- FIM DO SCRIPT
-- -- ============================================

-- SELECT 'Banco de dados criado com sucesso!' as mensagem;