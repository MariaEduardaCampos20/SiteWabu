<?php
 * API de Cadastro de Usuários
 * Endpoint: api/cadastro.php
 */

header('Content-Type: application/json');

echo json_encode(["teste" => "API funcionando"]);
exit;


require_once '../config/database.php';

require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}


// Permitir apenas POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
    exit;
}

try {
    // Obter dados do POST
    $data = json_decode(file_get_contents('php://input'), true);
    
    // Validar dados obrigatórios
    $campos_obrigatorios = ['fullName', 'email', 'phone', 'company', 'position', 'interest', 'password'];
    foreach ($campos_obrigatorios as $campo) {
        if (empty($data[$campo])) {
            throw new Exception("Campo obrigatório faltando: $campo");
        }
    }
    
    // Validar email
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        throw new Exception("Email inválido");
    }
    
    // Validar senha (mínimo 8 caracteres)
    if (strlen($data['password']) < 8) {
        throw new Exception("Senha deve ter no mínimo 8 caracteres");
    }
    
    // Conectar ao banco
    $database = new Database();
    $conn = $database->getConnection();
    
    // Verificar se email já existe
    $stmt = $conn->prepare("SELECT id FROM usuarios WHERE email = ?");
    $stmt->execute([$data['email']]);
    
    if ($stmt->fetch()) {
        http_response_code(409);
        echo json_encode([
            'success' => false,
            'message' => 'Este email já está cadastrado'
        ]);
        exit;
    }
    
    // Hash da senha
    $senha_hash = password_hash($data['password'], PASSWORD_BCRYPT);
    
    // Preparar dados para inserção
    $nome_completo = trim($data['fullName']);
    $email = strtolower(trim($data['email']));
    $telefone = preg_replace('/[^0-9]/', '', $data['phone']); // Remover formatação
    $empresa = trim($data['company']);
    $cargo = $data['position'];
    $interesse = $data['interest'];
    $newsletter = isset($data['newsletter']) && $data['newsletter'] ? 1 : 0;
    
    // Informações extras
    $ip_cadastro = $_SERVER['REMOTE_ADDR'] ?? null;
    $user_agent = $_SERVER['HTTP_USER_AGENT'] ?? null;
    
    // Inserir usuário
    $sql = "INSERT INTO usuarios (
        nome_completo, 
        email, 
        telefone, 
        empresa, 
        cargo, 
        interesse, 
        senha_hash,
        newsletter,
        ip_cadastro,
        user_agent
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
    
    $stmt = $conn->prepare($sql);
    $stmt->execute([
        $nome_completo,
        $email,
        $telefone,
        $empresa,
        $cargo,
        $interesse,
        $senha_hash,
        $newsletter,
        $ip_cadastro,
        $user_agent
    ]);
    
    $usuario_id = $conn->lastInsertId();
    
    // Gerar token de verificação de email
    $token = bin2hex(random_bytes(32));
    $expira_em = date('Y-m-d H:i:s', strtotime('+24 hours'));
    
    $stmt = $conn->prepare("INSERT INTO tokens_verificacao (usuario_id, token, tipo, expira_em) VALUES (?, ?, 'email', ?)");
    $stmt->execute([$usuario_id, $token, $expira_em]);
    
    // Registrar log
    $stmt = $conn->prepare("INSERT INTO logs_atividades (tipo, descricao, usuario_id, ip, user_agent) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([
        'cadastro',
        'Novo usuário cadastrado',
        $usuario_id,
        $ip_cadastro,
        $user_agent
    ]);
    
    // TODO: Enviar email de verificação
    // enviarEmailVerificacao($email, $nome_completo, $token);
    
    // Resposta de sucesso
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Cadastro realizado com sucesso!',
        'data' => [
            'id' => $usuario_id,
            'nome' => $nome_completo,
            'email' => $email,
            'verificacao_pendente' => true
        ]
    ]);
    
} catch (Throwable $e) {  // 👈 pega QUALQUER erro
    http_response_code(500);

    echo json_encode([
        'success' => false,
        'message' => 'Erro interno no servidor',
        'debug' => $e->getMessage() // pode remover em produção
    ]);
}


/**
 * Função para enviar email de verificação (implementar)
 */
function enviarEmailVerificacao($email, $nome, $token) {
    $link_verificacao = "https://seusite.com/verificar-email.php?token=$token";
    
    $assunto = "Verifique seu email - Nexa";
    $mensagem = "
        <html>
        <body>
            <h2>Bem-vindo à Nexa, $nome!</h2>
            <p>Obrigado por se cadastrar. Para ativar sua conta, clique no link abaixo:</p>
            <p><a href='$link_verificacao'>Verificar Email</a></p>
            <p>Este link expira em 24 horas.</p>
            <p>Se você não se cadastrou, ignore este email.</p>
        </body>
        </html>
    ";
    
    $headers = "MIME-Version: 1.0" . "\r\n";
    $headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
    $headers .= "From: noreply@nexa.com" . "\r\n";
    
    // Descomentar para enviar email real
    // mail($email, $assunto, $mensagem, $headers);
}

?>