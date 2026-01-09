CREATE DATABASE IF NOT EXISTS gerenciamento_colaboradores;
USE gerenciamento_colaboradores;

CREATE TABLE IF NOT EXISTS colaboradores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    matricula VARCHAR(20) NOT NULL UNIQUE,
    setor VARCHAR(50) NOT NULL,
    status ENUM('Ativo', 'Inativo', 'Férias', 'Afastado') NOT NULL DEFAULT 'Ativo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
