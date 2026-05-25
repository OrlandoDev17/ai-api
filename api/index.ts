import { groqService } from "./services/groq";
import { cerebrasService } from "./services/cerebras";
import { geminiService } from "./services/gemini";
import { openrouterService } from "./services/openrouter";
import type { ChatMessage, AIService } from "../types";

const services: AIService[] = [
  groqService,
  cerebrasService,
  geminiService,
  openrouterService,
];
let currentServiceIndex = 0;

function getNextService() {
  const service = services[currentServiceIndex];
  currentServiceIndex = (currentServiceIndex + 1) % services.length;
  return service;
}

// 🚀 Volvemos al motor nativo de Bun.serve para servidores persistentes
const server = Bun.serve({
  port: process.env.PORT ?? 4321, // Las plataformas inyectan el puerto automáticamente
  async fetch(req) {
    // Configuración básica de CORS para que tu frontend pueda consultar desde cualquier lado
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    // Responder a las peticiones de pre-vuelo de CORS
    if (req.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const { pathname } = new URL(req.url);

    if (req.method === "GET" && pathname === "/") {
      return new Response(
        "¡El Orquestador de IA en Bun está vivo y persistente!",
        {
          status: 200,
          headers: { "Content-Type": "text/plain", ...corsHeaders },
        },
      );
    }

    if (req.method === "POST" && pathname === "/chat") {
      try {
        const { messages } = (await req.json()) as { messages: ChatMessage[] };
        const service = getNextService();
        console.log("Usando el servicio:", service?.name);

        const generator = await service?.chat(messages);

        // En un servidor persistente de Bun, puedes pasar el generador directo o usar un ReadableStream
        const textEncoder = new TextEncoder();
        const stream = new ReadableStream({
          async start(controller) {
            if (!generator) return controller.close();
            try {
              for await (const chunk of generator) {
                controller.enqueue(textEncoder.encode(`data: ${chunk}\n\n`));
              }
            } catch (err) {
              console.error("Error transmitiendo:", err);
            } finally {
              controller.close();
            }
          },
        });

        return new Response(stream, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
            ...corsHeaders,
          },
        });
      } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
    }

    return new Response("Not Found", { status: 404, headers: corsHeaders });
  },
});

console.log(`🚀 Orquestador persistente corriendo en el puerto ${server.port}`);
