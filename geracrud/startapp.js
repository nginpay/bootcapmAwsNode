// startapp.js

require('dotenv').config()
const express = require('express');
const { generateDynamicCrud } = require('./dynamicCrudGenerator.js');
// Não precisamos mais do dotenv aqui, pois o script do package.json (node -r dotenv/config) já o carrega.

// --- 1. CONFIGURAÇÃO DINÂMICA DO BANCO DE DADOS ---
// As variáveis de ambiente já foram carregadas pelo 'dotenv/config' no script 'start'.

const DIALECT = process.env.DB_DIALECT;

console.log(DIALECT)

let sequelizeConfig = {};

if (DIALECT === 'sqlite') {
    // Configuração para SQLite (baseada em arquivo)
    sequelizeConfig = {
        dialect: 'sqlite',
        storage: process.env.DB_STORAGE || 'db.sqlite', 
        logging: false
    };
} else {
    // Configuração para MySQL, PostgreSQL ou outros (baseada em servidor)
    // O sequelize.options.database é usado no dynamicCrudGenerator.js para a introspecção
    sequelizeConfig = {
        dialect: DIALECT,
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT,
        username: process.env.DB_USER,
        password: process.env.DB_PASS,
        database: process.env.DB_NAME,
        logging: false
    };
}


const app = express();
const PORT = 3000;

// Middleware para processar JSON nas requisições
app.use(express.json()); 

// --- 2. EXECUÇÃO DA LIB ---
generateDynamicCrud(app, sequelizeConfig)
    .then(() => {
        app.listen(PORT, () => {
            console.log(`\n> Sua API REST CRUD está rodando em http://localhost:${PORT}`);
            console.log(`> Rotas geradas dinamicamente via Sequelize a partir do BD (${DIALECT}).`);
        });
    })
    .catch(err => {
        console.error("\n> ERRO CRÍTICO: Falha ao gerar o CRUD dinâmico.", err.message);
        console.error("Verifique se as configurações de BD no .env-setup estão corretas.");
        process.exit(1);
    });