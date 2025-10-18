const express = require("express");
const serverless = require("serverless-http");
const { MongoClient, ObjectId } = require("mongodb");

const uri = "mongodb://user:admin123@localhost:27017";
const client = new MongoClient(uri);

let db, products;

// Middleware para conectar no Mongo apenas uma vez
async function initDb() {
  if (!db) {
    await client.connect();
    db = client.db("Marketplace");
    products = db.collection("products");
    console.log("✅ Conectado ao MongoDB Marketplace");
  }
}

// Cria app Express
const app = express();
app.use(express.json());

// Rotas CRUD
// CREATE
app.post("/products", async (req, res) => {
  try {
    await initDb();
    const result = await products.insertOne(req.body);
    res.status(201).json({ insertedId: result.insertedId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao criar produto", details: err.message });
  }
});

// READ ALL
app.get("/products", async (req, res) => {
  try {
    await initDb();
    const allProducts = await products.find().toArray();
    res.json(allProducts);
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar produtos" });
  }
});

// READ ONE
app.get("/products/:id", async (req, res) => {
  try {
    await initDb();
    const product = await products.findOne({ _id: new ObjectId(req.params.id) });
    if (!product) return res.status(404).json({ error: "Produto não encontrado" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar produto" });
  }
});

app.get("/products/category/:category", async (req, res) => {
  try {
    // Conecta ao Mongo apenas uma vez
    await initDb();

    const categoryParam = req.params.category;

    // Busca todos os produtos dessa categoria
    const productList = await products.find({ category: categoryParam }).toArray();

    if (!productList || productList.length === 0) {
      return res.status(404).json({ error: "Nenhum produto encontrado nessa categoria" });
    }

    res.json(productList);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar produto", details: err.message });
  }
});

// UPDATE
app.put("/products/:id", async (req, res) => {
  try {
    await initDb();
    const result = await products.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body }
    );
    res.json({ modifiedCount: result.modifiedCount });
  } catch (err) {
    res.status(500).json({ error: "Erro ao atualizar produto" });
  }
});

// DELETE
app.delete("/products/:id", async (req, res) => {
  try {
    await initDb();
    const result = await products.deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ deletedCount: result.deletedCount });
  } catch (err) {
    res.status(500).json({ error: "Erro ao deletar produto" });
  }
});

// Exporta para o Serverless
module.exports.handler = serverless(app);
