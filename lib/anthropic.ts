import Anthropic from "@anthropic-ai/sdk";

const anthropicInstance = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export default anthropicInstance;

export const AI_MODEL = "claude-sonnet-4-6";
export const MAX_TOKENS = 4096;
export const MAX_HISTORY_MESSAGES = 20;

export type MessageParam = {
  role: "user" | "assistant";
  content: string;
};

export function buildConversationHistory(
  messages: Array<{ role: string; content: string }>
): MessageParam[] {
  const history = messages.slice(-MAX_HISTORY_MESSAGES);
  return history.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));
}
