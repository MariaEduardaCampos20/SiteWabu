<?php
/**
 * API de Agendamentos
 * Endpoint: api/agendamento.php
 */

require_once '../config/database.php';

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
    if (empty($data['nome']) || empty($data['email']) || empty($data['data']) || empty($data['horario'])) {
        throw new Exception("Todos os campos obrigatórios devem ser preenchidos");
    }
    
    // Validar email
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        throw new Exception("Email inválido");
    }
    
    // Validar data (não pode ser no passado)
    $data_agendamento = new DateTime($data['data']);
    $hoje = new DateTime();
    $hoje->setTime(0, 0, 0);
    
    if ($data_agendamento < $hoje) {
        throw new Exception("A data do agendamento não pode ser no passado");
    }
    
    // Conectar ao banco
    $database = new Database();
    $conn = $database->getConnection();
    
    // Verificar se já existe agendamento para este horário
    $stmt = $conn->prepare("
        SELECT id FROM agendamentos 
        WHERE data_preferida = ? 
        AND horario = ? 
        AND status != 'cancelado'
    ");
    $stmt->execute([$data['data'], $data['horario']]);
    
    if ($stmt->fetch()) {
        throw new Exception("Este horário já está reservado. Por favor, escolha outro horário.");
    }
    
    // Preparar dados
    $nome_completo = trim($data['nome']);
    $email = strtolower(trim($data['email']));
    $telefone = isset($data['telefone']) ? preg_replace('/[^0-9]/', '', $data['telefone']) : null;
    $data_preferida = $data['data'];
    $horario = $data['horario'];
    $mensagem = isset($data['mensagem']) ? trim($data['mensagem']) : null;
    $ip_origem = $_SERVER['REMOTE_ADDR'] ?? null;
    
    // Inserir agendamento
    $sql = "INSERT INTO agendamentos (
        nome_completo,
        email,
        telefone,
        data_preferida,
        horario,
        mensagem,
        ip_origem
    ) VALUES (?, ?, ?, ?, ?, ?, ?)";
    
    $stmt = $conn->prepare($sql);
    $stmt->execute([
        $nome_completo,
        $email,
        $telefone,
        $data_preferida,
        $horario,
        $mensagem,
        $ip_origem
    ]);
    
    $agendamento_id = $conn->lastInsertId();
    
    // Registrar log
    $stmt = $conn->prepare("INSERT INTO logs_atividades (tipo, descricao, ip) VALUES (?, ?, ?)");
    $stmt->execute([
        'agendamento',
        "Novo agendamento criado - ID: $agendamento_id",
        $ip_origem
    ]);
    
    // TODO: Enviar email de confirmação
    // enviarEmailConfirmacao($email, $nome_completo, $data_preferida, $horario);
    
    // Resposta de sucesso
    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Agendamento realizado com sucesso!',
        'data' => [
            'id' => $agendamento_id,
            'nome' => $nome_completo,
            'email' => $email,
            'data' => $data_preferida,
            'horario' => $horario,
            'status' => 'pendente'
        ]
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
    
    error_log("Erro no agendamento: " . $e->getMessage());
}

/**
 * Função para enviar email de confirmação
 */
function enviarEmailConfirmacao($email, $nome, $data, $horario) {
    $data_formatada = date('d/m/Y', strtotime($data));
    
    $assunto = "Agendamento Confirmado - Nexa";
    $mensagem = "
        <html>
        <body style='font-family: Arial, sans-serif;'>
            <h2 style='color: #7c3aed;'>Agendamento Confirmado!</h2>
            <p>Olá, $nome!</p>
            <p>Seu agendamento foi confirmado com sucesso.</p>
            <div style='background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;'>
                <h3 style='margin-top: 0;'>Detalhes do Agendamento:</h3>
                <p><strong>Data:</strong> $data_formatada</p>
                <p><strong>Horário:</strong> $horario</p>
            </div>
            <p>Entraremos em contato em breve para confirmar os detalhes.</p>
            <p>Atenciosamente,<br>Equipe Nexa</p>
        </body>
        </html>
    ";
    
    $headers = "MIME-Version: 1.0" . "\r\n";
    $headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
    $headers .= "From: contato@nexa.com" . "\r\n";
    
    // Descomentar para enviar email real
    // mail($email, $assunto, $mensagem, $headers);
}
?>