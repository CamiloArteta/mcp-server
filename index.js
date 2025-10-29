import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import axios from "axios";

// MCP Server que expone una herramienta para consumir el endpoint
// https://dev.appsjamar.com/appclientes/backend/api/v1/prototype/{company}/{quantity}/{tienda}/{sublinea}

const BASE_URL = "https://dev.appsjamar.com/appclientes/backend/api/v1/prototype";

const mcpServer = new Server({
  name: "consumir_endpoint_prototype",
  description: "Consume el endpoint prototype de appsjamar y devuelve la respuesta JSON.",
  strict: true,
  tools: [
    {
      name: "get_prototype",
      description:
        "Obtiene información desde /prototype/{company}/{quantity}/{tienda}/{sublinea}. Todos los parámetros son obligatorios.",
      parameters: {
        type: "object",
        properties: {
          company: { type: "string", description: "Identificador de la compañía" },
          quantity: { type: "integer", description: "Cantidad a solicitar (number)" },
          tienda: { type: "string", description: "Código o id de la tienda" },
          sublinea: { type: "string", description: "Sublínea del producto" }
        },
        required: ["company", "quantity", "tienda", "sublinea"]
      },
      execute: async (params) => {
        try {
          // Validación básica
          const { company, quantity, tienda, sublinea } = params;

          if (!company || quantity == null || !tienda || !sublinea) {
            return {
              status: "error",
              message: "Faltan parámetros obligatorios. Se requieren company, quantity, tienda y sublinea."
            };
          }

          // Construir URL
          const url = `${BASE_URL}/${encodeURIComponent(company)}/${encodeURIComponent(
            quantity
          )}/${encodeURIComponent(tienda)}/${encodeURIComponent(sublinea)}`;

          // Llamada al endpoint
          const response = await axios.get(url, {
            timeout: 15000, // 15s
            headers: {
              "Accept": "application/json",
              // Si la API requiere auth, agregar aquí el header Authorization
              // "Authorization": `Bearer ${process.env.API_TOKEN}`
            }
          });

          // Retornar estructura clara para que ChatGPT/cliente la procese
          return {
            status: "ok",
            httpStatus: response.status,
            data: response.data
          };
        } catch (err) {
          // Manejo de errores y recolección de información para debugging
          const message = err.response
            ? `Error HTTP ${err.response.status} - ${JSON.stringify(err.response.data)}`
            : err.message;

          return {
            status: "error",
            message
          };
        }
      }
    }
  ]
});

// Iniciar el servidor MCP (el SDK suele exponer un método start o similar)
// Si el SDK que usas difiere, adapta la llamada de inicio según la documentación.

async function main() {
    const transport = new StdioServerTransport()
    await mcpServer.connect(transport)
    console.log("MCP Server is running and ready to accept requests...");
}

main().catch((err) => {
    console.error(`Error: ${err.message}`);
    process.exit(1);
})

