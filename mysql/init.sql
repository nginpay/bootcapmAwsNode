-- init.sql
-- Altera o usuário 'root' para permitir conexões de qualquer host ('%')
-- O host padrão é 'localhost', que impede conexões externas.
-- Usar '%' (qualquer host) garante o acesso full access remoto.
ALTER USER 'root'@'localhost' IDENTIFIED BY 'admin';
CREATE USER 'root'@'%' IDENTIFIED BY 'admin';

-- Concede todos os privilégios ao root para qualquer banco de dados e host
GRANT ALL PRIVILEGES ON *.* TO 'root'@'%' WITH GRANT OPTION;
FLUSH PRIVILEGES;