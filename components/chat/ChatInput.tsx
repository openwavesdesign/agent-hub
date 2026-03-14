"use client";

import { useRef, useEffect, KeyboardEvent } from "react";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  agentColor: string;
  placeholder?: string;
}

export default function ChatInput({
  value,
  onChange,
  onSubmit,
  disabled,
  agentColor,
  placeholder,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 160)}px`;
  }, [value]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !disabled) onSubmit();
    }
  };

  return (
    <div className="border-t border-[#1a2540] bg-[#0c1222] px-4 py-3">
      <div className="flex items-end gap-2 rounded-xl border border-[#263554] bg-[#0f1a2e] px-3 py-2 transition-colors focus-within:border-[#4477aa]">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder ?? "Type a message..."}
          rows={1}
          className="flex-1 resize-none bg-transparent text-sm text-[#c8d6e5] placeholder-[#4455aa] outline-none scrollbar-thin"
          style={{ minHeight: "36px", maxHeight: "160px" }}
        />
        <div className="flex flex-col items-end gap-1">
          <button
            onClick={() => value.trim() && !disabled && onSubmit()}
            disabled={!value.trim() || disabled}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white transition-all disabled:opacity-30"
            style={{ backgroundColor: agentColor }}
            title="Send message"
          >
            <Send size={14} />
          </button>
        </div>
      </div>
      <p className="mt-1 text-center text-[10px] text-[#4455aa]">
        Shift+Enter for new line
      </p>
    </div>
  );
}
