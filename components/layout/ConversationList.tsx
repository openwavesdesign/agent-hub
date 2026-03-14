"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Pin, Trash2, Plus } from "lucide-react";
import type { ConversationSummary } from "@/types";
import { formatDate, cn } from "@/lib/utils";

interface ConversationListProps {
  agentId: string;
  activeConversationId?: string;
  onConversationSelect?: () => void;
}

export default function ConversationList({
  agentId,
  activeConversationId,
  onConversationSelect,
}: ConversationListProps) {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch(`/api/conversations?agentId=${agentId}`);
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } finally {
      setLoading(false);
    }
  }, [agentId]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations, pathname]);

  const handlePin = async (e: React.MouseEvent, id: string, pinned: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    await fetch(`/api/conversations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pinned: !pinned }),
    });
    fetchConversations();
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Delete this conversation?")) return;
    await fetch(`/api/conversations/${id}`, { method: "DELETE" });
    if (activeConversationId === id) {
      router.push(`/dashboard/${agentId}`);
    }
    fetchConversations();
  };

  if (loading) {
    return (
      <div className="px-4 py-2 text-xs text-[#4455aa]">Loading...</div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="px-4 py-2 text-xs text-[#4455aa]">No conversations yet</div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5 px-2">
      {conversations.map((conv) => {
        const isActive = conv.id === activeConversationId;
        return (
          <Link
            key={conv.id}
            href={`/dashboard/${agentId}?conversation=${conv.id}`}
            onClick={onConversationSelect}
            className={cn(
              "group relative flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
              isActive
                ? "bg-[#1a2540] text-[#c8d6e5]"
                : "text-[#6677aa] hover:bg-[#0f1a2e] hover:text-[#c8d6e5]"
            )}
          >
            {conv.pinned && (
              <Pin size={10} className="shrink-0 text-[#6677aa]" />
            )}
            <span className="flex-1 truncate text-xs">{conv.title}</span>
            <span className="shrink-0 text-[10px] text-[#4455aa]">
              {formatDate(conv.updatedAt)}
            </span>
            <div className="absolute right-1 top-1/2 -translate-y-1/2 hidden items-center gap-0.5 group-hover:flex">
              <button
                onClick={(e) => handlePin(e, conv.id, conv.pinned)}
                className="rounded p-1 text-[#6677aa] hover:text-white"
                title={conv.pinned ? "Unpin" : "Pin"}
              >
                <Pin size={11} />
              </button>
              <button
                onClick={(e) => handleDelete(e, conv.id)}
                className="rounded p-1 text-[#6677aa] hover:text-red-400"
                title="Delete"
              >
                <Trash2 size={11} />
              </button>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
