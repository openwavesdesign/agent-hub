"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { Agent, Message } from "@/types";
import MessageBubble from "./MessageBubble";
import ChatInput from "./ChatInput";
import TypingIndicator from "./TypingIndicator";
import EmptyState from "./EmptyState";
import Header from "@/components/layout/Header";

interface ChatAreaProps {
  agent: Agent;
  conversationId?: string;
  onMenuToggle?: () => void;
}

export default function ChatArea({
  agent,
  conversationId: initialConversationId,
  onMenuToggle,
}: ChatAreaProps) {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [conversationId, setConversationId] = useState<string | undefined>(
    initialConversationId
  );
  const [conversationTitle, setConversationTitle] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingContent, scrollToBottom]);

  // Load messages when conversation changes
  useEffect(() => {
    setConversationId(initialConversationId);
    setMessages([]);
    setStreamingContent("");
    setError(null);

    if (initialConversationId) {
      fetch(`/api/conversations/${initialConversationId}/messages`)
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setMessages(data);
        })
        .catch(() => {});

      fetch(`/api/conversations/${initialConversationId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.title) setConversationTitle(data.title);
        })
        .catch(() => {});
    } else {
      setConversationTitle("");
    }
  }, [initialConversationId]);

  const handleNewChat = () => {
    router.push(`/dashboard/${agent.id}`);
  };

  const sendMessage = useCallback(async (messageText?: string) => {
    const text = (messageText ?? input).trim();
    if (!text || isLoading) return;

    setInput("");
    setIsLoading(true);
    setStreamingContent("");
    setError(null);

    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      conversationId: conversationId ?? "",
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: conversationId ?? null,
          agentId: agent.id,
          message: text,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error ?? "Failed to send message");
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response stream");

      const decoder = new TextDecoder();
      let accumulated = "";
      let newConversationId = conversationId;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6);
          if (data === "[DONE]") continue;

          try {
            const parsed = JSON.parse(data);
            if (parsed.type === "text") {
              accumulated += parsed.content;
              setStreamingContent(accumulated);
            } else if (parsed.type === "conversationId") {
              newConversationId = parsed.content;
              setConversationId(parsed.content);
              router.replace(
                `/dashboard/${agent.id}?conversation=${parsed.content}`,
                { scroll: false }
              );
            } else if (parsed.type === "title") {
              setConversationTitle(parsed.content);
            } else if (parsed.type === "error") {
              throw new Error(parsed.content);
            }
          } catch (parseErr) {
            if (parseErr instanceof SyntaxError) continue;
            throw parseErr;
          }
        }
      }

      // Add final assistant message
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        conversationId: newConversationId ?? "",
        role: "assistant",
        content: accumulated,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setStreamingContent("");
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Something went wrong";
      setError(errorMsg);
      setMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
      setInput(text);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, conversationId, agent.id, router]);

  const hasMessages = messages.length > 0;

  return (
    <div className="flex h-full flex-col">
      <Header
        agent={agent}
        conversationId={conversationId}
        conversationTitle={conversationTitle}
        onNewChat={handleNewChat}
        onMenuToggle={onMenuToggle}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto py-4 scrollbar-thin">
          {!hasMessages && !isLoading ? (
            <EmptyState agent={agent} onStarterPrompt={(p) => sendMessage(p)} />
          ) : (
            <>
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  agentColor={agent.colorHex}
                />
              ))}
              {streamingContent && (
                <div className="group flex items-start gap-2 px-4 py-1">
                  <div className="max-w-[85%] rounded-[18px] rounded-bl-[4px] border border-[#1a2540] bg-[#0f1a2e] px-4 py-3 text-sm text-[#c8d6e5]">
                    <p className="whitespace-pre-wrap leading-relaxed">
                      {streamingContent}
                      <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-[#4477aa]" />
                    </p>
                  </div>
                </div>
              )}
              {isLoading && !streamingContent && <TypingIndicator />}
            </>
          )}

          {error && (
            <div className="mx-4 my-2 rounded-lg border border-red-900 bg-red-950/50 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <ChatInput
          value={input}
          onChange={setInput}
          onSubmit={() => sendMessage()}
          disabled={isLoading}
          agentColor={agent.colorHex}
        />
      </div>
    </div>
  );
}
