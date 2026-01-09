<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

// Helper para ler input JSON
function getJsonInput() {
    return json_decode(file_get_contents("php://input"), true);
}

switch ($method) {
    case 'GET':
        $query = "SELECT * FROM colaboradores WHERE 1=1";
        $params = [];

        if (isset($_GET['search']) && !empty($_GET['search'])) {
            $search = "%" . $_GET['search'] . "%";
            $query .= " AND (nome LIKE :search OR matricula LIKE :search)";
            $params[':search'] = $search;
        }

        if (isset($_GET['setor']) && !empty($_GET['setor'])) {
            $query .= " AND setor = :setor";
            $params[':setor'] = $_GET['setor'];
        }

        $query .= " ORDER BY nome ASC";

        try {
            $stmt = $pdo->prepare($query);
            $stmt->execute($params);
            $result = $stmt->fetchAll();
            echo json_encode($result);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => "Erro ao buscar dados: " . $e->getMessage()]);
        }
        break;

    case 'POST':
        $data = getJsonInput();
        
        if (!isset($data['nome']) || !isset($data['matricula']) || !isset($data['setor']) || !isset($data['status'])) {
            http_response_code(400);
            echo json_encode(["message" => "Dados incompletos."]);
            exit;
        }

        try {
            $sql = "INSERT INTO colaboradores (nome, matricula, setor, status) VALUES (:nome, :matricula, :setor, :status)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':nome' => $data['nome'],
                ':matricula' => $data['matricula'],
                ':setor' => $data['setor'],
                ':status' => $data['status']
            ]);
            http_response_code(201);
            echo json_encode(["message" => "Colaborador criado com sucesso.", "id" => $pdo->lastInsertId()]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => "Erro ao criar colaborador: " . $e->getMessage()]);
        }
        break;

    case 'PUT':
        $data = getJsonInput();

        if (!isset($data['id']) || !isset($data['nome']) || !isset($data['matricula']) || !isset($data['setor']) || !isset($data['status'])) {
            http_response_code(400);
            echo json_encode(["message" => "Dados incompletos."]);
            exit;
        }

        try {
            $sql = "UPDATE colaboradores SET nome = :nome, matricula = :matricula, setor = :setor, status = :status WHERE id = :id";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':nome' => $data['nome'],
                ':matricula' => $data['matricula'],
                ':setor' => $data['setor'],
                ':status' => $data['status'],
                ':id' => $data['id']
            ]);
            echo json_encode(["message" => "Colaborador atualizado com sucesso."]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => "Erro ao atualizar colaborador: " . $e->getMessage()]);
        }
        break;

    case 'DELETE':
        $data = getJsonInput();
        
        // Se o ID não vier no corpo, tenta pegar da query string (para facilitar testes ou chamadas simples)
        $id = $data['id'] ?? $_GET['id'] ?? null;

        if (!$id) {
            http_response_code(400);
            echo json_encode(["message" => "ID não fornecido."]);
            exit;
        }

        try {
            $sql = "DELETE FROM colaboradores WHERE id = :id";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([':id' => $id]);
            echo json_encode(["message" => "Colaborador excluído com sucesso."]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(["message" => "Erro ao excluir colaborador: " . $e->getMessage()]);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(["message" => "Método não permitido."]);
        break;
}
?>
