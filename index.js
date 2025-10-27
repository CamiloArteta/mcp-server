import express from 'express';
import bodyParser from 'body-parser';

const app = express();
app.use(bodyParser.json());

const HOST = process.env.HOST || '0.0.0.0'
const PORT = 3000;

app.get('/mcp', (req, res) => {
    res.json({
        name: "Jamar MCP Server",
        description: "Servidor MCP para extraer disponibilidad de productos en Jamar e-commerce",
        tools: [
            {
                id: "availability",
                title: "Buscar disponibilidad en CENDIS",
                description: "Busca la disponibilidad de un producto en los diferentes CENDIS de Jamar",
                inputs: {
                    id: {sku: "string"}
                }
            }
        ]
    })
});

app.post("mcp/invoke/availability", async (req, res) => {
    const { sku } = req.body || {};

    const availability = await fetch(`https://3plmmfv3i1.execute-api.us-east-1.amazonaws.com/api/v1/products/publishing`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            agency: "01",
            project: 1,
            apply: ["C", "A"],
            department: "AT",
            products: [{
                sku: sku,
                quantity: 1
            }]
        })
    });

    res.json({
        availability: await availability.json()
    })
});

app.listen(PORT, HOST, () => {
    console.log(`Servidor MCP corriendo en http://localhost:${PORT}`)
});
