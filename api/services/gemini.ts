import { GoogleGenAI } from "@google/genai";
import type { AIService, ChatMessage } from "../../types";

const ai = new GoogleGenAI({
  apiKey: process.env["GEMINI_API_KEY"],
});

export const geminiService: AIService = {
  name: "gemini",
  async chat(messages: ChatMessage[]) {
    const tools = [
      {
        googleSearch: {},
      },
    ];

    const systemMessage = messages.find((m) => m.role === "system");
    const systemInstruction = systemMessage ? systemMessage.content : undefined;

    const contents = messages
      .filter((m) => m.role !== "system")
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [
          {
            text: m.content,
          },
        ],
      }));

    const config = {
      thinkingConfig: {
        thinkingLevel: "medium",
      },
      tools,
      systemInstruction,
    };

    const response = await ai.models.generateContentStream({
      model: "gemini-3-flash-preview",
      config: config as any,
      contents,
    });

    return (async function* () {
      for await (const chunk of response) {
        yield chunk.text || "";
      }
    })();
  },
};
