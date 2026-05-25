export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export type AIService = {
  name: string;
  chat(messages: ChatMessage[]): Promise<AsyncGenerator<string>>;
};
