// setup_db.js

const { Sequelize, DataTypes } = require('sequelize');
const fs = require('fs');
const path = require('path');

// --- 1. CONFIGURAÇÃO BASEADA EM VARIÁVEIS DE AMBIENTE ---
const DIALECT = process.env.DB_DIALECT || 'sqlite';
const DB_NAME = process.env.DB_NAME;

// Define a configuração de conexão
let sequelizeConfig = {};

if (DIALECT === 'sqlite') {
    const dbFile = process.env.DB_STORAGE || 'db.sqlite';
    const dbPath = path.resolve(__dirname, dbFile);
    
    // Remove o arquivo SQLite existente
    if (fs.existsSync(dbPath)) {
        fs.unlinkSync(dbPath);
    }

    sequelizeConfig = {
        dialect: 'sqlite',
        storage: dbFile,
        logging: false
    };

} else if (DIALECT === 'mysql' || DIALECT === 'postgres') {
    if (!DB_NAME) {
        console.error("ERRO: Para MySQL/Postgres, defina DB_NAME no .env-setup.");
        process.exit(1);
    }
    
    sequelizeConfig = {
        dialect: DIALECT,
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT, // Sequelize detecta automaticamente as portas padrão
        username: process.env.DB_USER,
        password: process.env.DB_PASS,
        database: DB_NAME,
        logging: false
    };

} else {
    console.error(`Dialeto de banco de dados não suportado: ${DIALECT}`);
    process.exit(1);
}


async function setupDatabase() {
    console.log(`Iniciando setup para o dialeto: ${DIALECT}`);
    
    // Cria a instância do Sequelize com a configuração dinâmica
    const sequelize = new Sequelize(sequelizeConfig);

    try {
        await sequelize.authenticate();
        console.log(`Conexão Sequelize (${DIALECT}) estabelecida com sucesso.`);

        // --- 2. Definir o Modelo Estático (Igual para todos os BDs) ---
        const Cliente = sequelize.define('Cliente', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            nome: {
                type: DataTypes.STRING,
                allowNull: false
            },
            cpf: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true
            }
        }, {
            tableName: 'clientes',
            timestamps: false
        });

        // Sincroniza (cria a tabela, forçando o reset)
        // ATENÇÃO: force: true APAGA A TABELA e recria.
        await sequelize.sync({ force: true }); 
        console.log("Tabela 'clientes' criada/resetada.");

        // --- 3. Popular com dados ---
        await Cliente.bulkCreate([
            { nome: "Carlos Silva", cpf: "123.456.789-00" },
            { nome: "Maria Souza", cpf: "987.654.321-11" }
        ]);

        console.log("Banco de dados criado e populado.");

    } catch (error) {
        console.error(`Erro no setup do banco de dados (${DIALECT}):`, error.message);
        console.error("Verifique se o BD, usuário e senha estão corretos no .env-setup.");
    } finally {
        await sequelize.close();
    }
}

setupDatabase();