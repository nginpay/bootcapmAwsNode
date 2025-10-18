// dynamicCrudGenerator.js


require('dotenv').config()
const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');

// --- 1. INTROSPECÇÃO DO BANCO E GERAÇÃO DO MODELO DINÂMICO ---
async function introspectAndCreateModels(sequelize) {
    const dialect = sequelize.getDialect();
    const databaseName = sequelize.options.database;

    let tableQuery = '';
    
    // Define a query de introspecção baseada no dialeto
    if (dialect === 'sqlite') {
        tableQuery = "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'";
    } else if (dialect === 'mysql') {
        // MySQL usa INFORMATION_SCHEMA para listar tabelas
        tableQuery = `SELECT table_name as name FROM information_schema.tables WHERE table_schema = '${databaseName}' AND table_type = 'BASE TABLE'`;
    } else if (dialect === 'postgres') {
        // PostgreSQL usa informações do catálogo e o schema 'public'
        tableQuery = "SELECT table_name as name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'";
    } else {
        throw new Error(`Dialeto ${dialect} não suportado para introspecção dinâmica.`);
    }

    // 1. Acessa o esquema para listar todas as tabelas
    const [results] = await sequelize.query(tableQuery);
    
    // Normaliza o nome da coluna para 'name' e filtra metadados internos
    const tableNames = results
        .map(row => row.name || row.table_name)
        .filter(name => name !== 'sequelizemeta'); 

    const models = {};

    for (const tableName of tableNames) {
        // 2. Acessa as informações de coluna (describe)
        const columns = await sequelize.getQueryInterface().describeTable(tableName);
        const modelAttributes = {};

        // 3. Mapeia colunas para atributos Sequelize
        for (const columnName in columns) {
            const column = columns[columnName];
            
            // Note: column.type já é retornado como string compatível com DataTypes
            modelAttributes[columnName] = {
                type: column.type, 
                allowNull: column.allowNull,
                primaryKey: column.primaryKey,
                autoIncrement: column.autoIncrement
            };
        }

        // 4. Cria o modelo dinâmico
        const DynamicModel = sequelize.define(
            tableName.charAt(0).toUpperCase() + tableName.slice(1), 
            modelAttributes,
            {
                tableName: tableName,
                timestamps: false
            }
        );
        models[tableName] = DynamicModel;
        console.log(`> Modelo Sequelize gerado dinamicamente para tabela: ${tableName}`);
    }

    return models;
}


// --- 2. GERAÇÃO DINÂMICA DE ROTAS (O CORE DO CRUD COMPLETO) ---
function generateCrudRoutes(app, modelName, Model) {
    const baseUrl = `/${modelName.toLowerCase()}`;
    console.log(`> Rotas REST geradas: ${baseUrl}`);
    
    const primaryKey = Model.primaryKeyAttribute; 
    

    // 1. CREATE (POST /entidade)
    app.post(baseUrl, async (req, res) => {
        try {
            const result = await Model.create(req.body);
            res.status(201).json(result);
        } catch (error) {
            res.status(500).json({ message: "Erro ao criar registro", error: error.message });
        }
    });

    // 2. READ ALL (GET /entidade)
    app.get(baseUrl, async (req, res) => {
        try {
            const records = await Model.findAll();
            res.json(records);
        } catch (error) {
            res.status(500).json({ message: "Erro ao buscar registros", error: error.message });
        }
    });

    // 3. READ ONE (GET /entidade/:id)
    app.get(`${baseUrl}/:id`, async (req, res) => {
        try {
            const record = await Model.findByPk(req.params.id);

            if (record) {
                res.json(record);
            } else {
                res.status(404).json({ message: `${modelName} não encontrado` });
            }
        } catch (error) {
            res.status(500).json({ message: "Erro ao buscar registro", error: error.message });
        }
    });

    // 4. UPDATE (PUT /entidade/:id)
    app.put(`${baseUrl}/:id`, async (req, res) => {
        try {
            const [updatedRows] = await Model.update(req.body, {
                where: { [primaryKey]: req.params.id }
            });

            if (updatedRows > 0) {
                // Busca e retorna o registro atualizado
                const updatedRecord = await Model.findByPk(req.params.id);
                res.status(200).json(updatedRecord);
            } else {
                res.status(404).json({ message: `${modelName} não encontrado para atualização` });
            }
        } catch (error) {
            res.status(500).json({ message: "Erro ao atualizar registro", error: error.message });
        }
    });

    // 5. DELETE (DELETE /entidade/:id)
    app.delete(`${baseUrl}/:id`, async (req, res) => {
        try {
            const deletedRows = await Model.destroy({
                where: { [primaryKey]: req.params.id }
            });

            if (deletedRows > 0) {
                // Sucesso na deleção
                res.status(200).json({ message: `${modelName} deletado com sucesso.`, linesAffected: deletedRows });
            } else {
                // ID não encontrado
                res.status(404).json({ message: `${modelName} não encontrado para deleção.` });
            }
        } catch (error) {
            res.status(500).json({ message: "Erro ao deletar registro", error: error.message });
        }
    });
}


// --- FUNÇÃO PRINCIPAL DA LIB ---
async function generateDynamicCrud(app, sequelizeConfig) {
    const sequelize = new Sequelize(sequelizeConfig);
    
    // Tenta autenticar antes de prosseguir
    await sequelize.authenticate();
    console.log("Conexão Sequelize estabelecida com sucesso.");

    const models = await introspectAndCreateModels(sequelize);
    
    for (const tableName in models) {
        generateCrudRoutes(app, tableName, models[tableName]);
    }
}

// Exporta a função usando CJS
module.exports = {
    generateDynamicCrud
};