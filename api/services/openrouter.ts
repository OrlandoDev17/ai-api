import { OpenRouter } from "@openrouter/sdk";
import type { AIService, ChatMessage } from "../../types";

const openrouter = new OpenRouter({
  apiKey: process.env["OPENROUTER_API_KEY"],
});

export const openrouterService: AIService = {
  name: "openrouter",
  async chat(messages: ChatMessage[]) {
    const stream = await openrouter.chat.send({
      chatRequest: {
        model: "deepseek/deepseek-v4-flash",
        messages: messages as any,
        stream: true,
      },
    });

    return (async function* () {
      for await (const chunk of stream) {
        const content = (chunk as any).choices[0]?.delta?.content;
        yield content || "";
      }
    })();
  },
};
