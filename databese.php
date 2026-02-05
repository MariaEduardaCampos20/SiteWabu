<?php
/**
 * Configuração do Banco de Dados
 * Nexa - Sistema de Cadastro
 */

// Configurações do Banco de Dados
define('DB_HOST', 'localhost');      // Host do banco
define('DB_NAME', 'nexa_db');        // Nome do banco de dados
define('DB_USER', 'root');           // Usuário do banco
define('DB_PASS', '');               // Senha do banco (deixe vazio para localhost)
define('DB_CHARSET', 'utf8mb4');     // Charset

// Timezone
date_default_timezone_set('America/Sao_Paulo');

// Configurações de Erro (desenvolvimento)
error_reporting(E_ALL);
ini_set('display_errors', 0); // ⚠️ MUITO IMPORTANTE


// Headers para CORS (permitir requisições do frontend)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

// Classe de Conexão com Banco de Dados
class Database {
    private $conn = null;
    
    /**
     * Conectar ao banco de dados
     */
    public function connect() {
        try {
            $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
            
            $options = [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ];
            
            $this->conn = new PDO($dsn, DB_USER, DB_PASS, $options);
            
            return $this->conn;
            
        } catch(PDOException $e) {
            error_log("Erro de conexão: " . $e->getMessage());
            throw new Exception("Erro ao conectar com o banco de dados");
        }
    }
    
    /**
     * Obter conexão
     */
    public function getConnection() {
        if ($this->conn === null) {
            return $this->connect();
        }
        return $this->conn;
    }
}
