"use client";

import { useRouter } from "next/navigation";
import { Plus, Download, Trash2, Menu } from "lucide-react";
import type { Agent } from "@/types";

interface HeaderProps {
  agent: Agent;
  conversationId?: string;
  conversationTitle?: string;
  onNewChat: () => void;
  onMenuToggle?: () => void;
}

export default function Header({
  agent,
  conversationId,
  conversationTitle,
  onNewChat,
  onMenuToggle,
}: HeaderProps) {
  const router = useRouter();

  const handleExport = async () => {
    if (!conversationId) return;
    window.location.href = `/api/export/${conversationId}`;
  };

  const handleDelete = async () => {
    if (!conversationId) return;
    if (!confirm("Delete this conversation?")) return;
    await fetch(`/api/conversations/${conversationId}`, { method: "DELETE" });
    router.push(`/dashboard/${agent.id}`);
  };

  return (
    <header className="flex h-14 items-center justify-between border-b border-[#1a2540] bg-[#0c1222] px-4">
      <div className="flex items-center gap-3">
        {onMenuToggle && (
          <button
            onClick={onMenuToggle}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6677aa] transition-colors hover:bg-[#1a2540] hover:text-white lg:hidden"
          >
            <Menu size={18} />
          </button>
        )}
        <span className="text-xl leading-none">{agent.icon}</span>
        <div>
          <h1
            className="text-sm font-semibold"
            style={{ color: agent.colorHex }}
          >
            {agent.name}
          </h1>
          {conversationTitle ? (
            <p className="text-xs text-[#6677aa] truncate max-w-xs">{conversationTitle}</p>
          ) : (
            <p className="text-xs text-[#6677aa]">{agent.description}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={onNewChat}
          className="flex h-8 items-center gap-1.5 rounded-lg border border-[#263554] px-3 text-xs text-[#c8d6e5] transition-colors hover:bg-[#1a2540]"
          title="New conversation"
        >
          <Plus size={14} />
          <span className="hidden sm:inline">New Chat</span>
        </button>
        {conversationId && (
          <>
            <button
              onClick={handleExport}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6677aa] transition-colors hover:bg-[#1a2540] hover:text-white"
              title="Export as Markdown"
            >
              <Download size={15} />
            </button>
            <button
              onClick={handleDelete}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6677aa] transition-colors hover:bg-[#1a2540] hover:text-red-400"
              title="Delete conversation"
            >
              <Trash2 size={15} />
            </button>
          </>
        )}
      </div>
    </header>
  );
}
