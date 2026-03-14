export type AgentId = "intake" | "proposal" | "comms" | "seo" | "competitive";

export interface Agent {
  id: AgentId;
  name: string;
  description: string;
  icon: string;
  color: string;
  colorHex: string;
  systemPrompt: string;
  starterPrompts: string[];
}

export interface ConversationSummary {
  id: string;
  agentId: string;
  title: string;
  pinned: boolean;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  messageCount?: number;
}

export interface Message {
  id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface ChatRequest {
  conversationId: string | null;
  agentId: string;
  message: string;
}

export interface StreamChunk {
  type: "text" | "conversationId" | "title" | "error";
  content: string;
}
