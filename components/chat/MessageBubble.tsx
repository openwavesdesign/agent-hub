"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import MarkdownRenderer from "./MarkdownRenderer";
import type { Message } from "@/types";
import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  message: Message;
  agentColor: string;
}

export default function MessageBubble({ message, agentColor }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isUser) {
    return (
      <div className="flex justify-end px-4 py-1">
        <div
          className="max-w-[75%] rounded-[18px] rounded-br-[4px] px-4 py-3 text-sm text-white"
          style={{ backgroundColor: agentColor }}
        >
          <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex items-start gap-2 px-4 py-1">
      <div className="max-w-[85%] rounded-[18px] rounded-bl-[4px] border border-[#1a2540] bg-[#0f1a2e] px-4 py-3 text-sm text-[#c8d6e5]">
        <MarkdownRenderer content={message.content} />
        <div className="mt-2 flex justify-end opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={handleCopy}
            className={cn(
              "flex items-center gap-1 rounded px-2 py-0.5 text-[10px] transition-colors",
              copied
                ? "text-green-400"
                : "text-[#4455aa] hover:text-[#8899aa]"
            )}
            title="Copy message"
          >
            {copied ? <Check size={11} /> : <Copy size={11} />}
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>
    </div>
  );
}
