# 🚀 Dynamic CRUD Generator (Sequelize Edition)

Este projeto é um protótipo de uma biblioteca (lib) que gera automaticamente rotas REST CRUD (Create, Read, Update, Delete) completas para **todas as tabelas** de um banco de dados relacional (SQLite, MySQL, PostgreSQL, etc.) em *runtime*.

Ele utiliza a capacidade de **introspecção de esquema** do Sequelize para inspecionar a estrutura do banco de dados e criar os modelos ORM e os endpoints Express dinamicamente, sem a necessidade de definir um único modelo de forma manual.

## 🌟 Funcionalidades

* **Geração Automática de Modelos:** Cria modelos Sequelize em *runtime* com base no esquema do banco de dados (tabelas e colunas).
* **Rotas CRUD Completas:** Gera endpoints `GET`, `POST`, `PUT` e `DELETE` para cada tabela.
* **Suporte Multi-Dialeto:** Configurável para SQLite, MySQL, PostgreSQL (e outros dialetos suportados pelo Sequelize).
* **Simples e Leve:** Baseado em Node.js e Express, utilizando apenas a sintaxe CommonJS nativa.

## 🛠️ Tecnologias

* **Node.js**
* **Express** (Framework Web)
* **Sequelize** (ORM)
* **sqlite3**, **pg**, **mysql2** (Drivers de BD)

## ⚙️ Configuração e Instalação

### Pré-requisitos

* Node.js (versão 18+)
* npm (gerenciador de pacotes do Node)

### 1. Clonar o Repositório

### 2. Configurar o .env-setup

O arquivo .env-setup define o dialeto e as credenciais do banco de dados. Você deve editar este arquivo para escolher seu ambiente.

* Configuração para SQLITE

```bash
DB_DIALECT=sqlite
DB_STORAGE=db.sqlite
```

* Configuração para usar MySQL ou Postgres

```bash
# DB_DIALECT=sqlite
# DB_STORAGE=db.sqlite

DB_DIALECT=mysql
DB_HOST=localhost
DB_PORT=3306 
DB_USER=root
DB_PASS=sua_senha_aqui
DB_NAME=seu_banco_de_dados_existente
```

### 3. Rodar o setup para criar o banco de dados e as tabelas

``` bash
npm run setup
```

### 4. Rodar o script da aplicação

``` bash
npm start
```

### 5. Testando a aplicação e executando requisições na API

* Exemplo GET ALL
``` bash
curl -X GET http://localhost:3000/clientes
```

* Exemplo de GET ONE
``` bash
curl -X GET http://localhost:3000/clientes/3
```

* Exemplo de POST
``` bash
curl -X POST \
  -H "Content-Type: application/json" \
  -d '{"nome": "Joao Teste cURL", "cpf": "444.444.444-44"}' \
  http://localhost:3000/clientes
```

* Exemplo de UPDATE
``` bash
curl -X PUT \
  -H "Content-Type: application/json" \
  -d '{"nome": "Joao Atualizado via cURL", "cpf": "444.444.444-44"}' \
  http://localhost:3000/clientes/3
```

* Exemplo de DELETE
``` bash
curl -X DELETE http://localhost:3000/clientes/3
```