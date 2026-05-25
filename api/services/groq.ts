import { Groq } from "groq-sdk";
import type { AIService, ChatMessage } from "../../types";

const groq = new Groq();

export const groqService: AIService = {
  name: "groq",
  async chat(messages: ChatMessage[]) {
    const chatCompletion = await groq.chat.completions.create({
      messages,
      model: "openai/gpt-oss-20b",
      temperature: 1,
      max_completion_tokens: 5000,
      top_p: 1,
      stream: true,
      reasoning_effort: "medium",
      stop: null,
    });

    return (async function* () {
      for await (const chunk of chatCompletion) {
        yield chunk.choices[0]?.delta?.content || "";
      }
    })();
  },
};
