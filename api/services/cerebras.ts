import Cerebras from "@cerebras/cerebras_cloud_sdk";
import type { AIService, ChatMessage } from "../../types";

const cerebras = new Cerebras();

export const cerebrasService: AIService = {
  name: "cerebras",
  async chat(messages: ChatMessage[]) {
    const stream = await cerebras.chat.completions.create({
      messages: messages as any,
      model: "llama3.1-70b",
      stream: true,
      max_completion_tokens: 8192,
      temperature: 0.7,
    });

    return (async function* () {
      for await (const chunk of stream) {
        yield (chunk as any).choices[0]?.delta?.content || "";
      }
    })();
  },
};
