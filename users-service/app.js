const express = require('express');

const app = express()

app.get('/health', asyn, (req, res) => {
    res.json(' ready...')
})

// Servidor rodando na porta 3000
app.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
});
