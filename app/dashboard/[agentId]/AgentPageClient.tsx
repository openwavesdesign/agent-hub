"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import ChatArea from "@/components/chat/ChatArea";
import type { Agent } from "@/types";

interface AgentPageClientProps {
  agent: Agent;
}

function AgentPageInner({ agent }: AgentPageClientProps) {
  const searchParams = useSearchParams();
  const conversationId = searchParams.get("conversation") ?? undefined;

  return (
    <div className="flex h-full flex-col">
      <ChatArea agent={agent} conversationId={conversationId} />
    </div>
  );
}

export default function AgentPageClient({ agent }: AgentPageClientProps) {
  return (
    <Suspense fallback={<div className="flex-1 bg-[#0c1222]" />}>
      <AgentPageInner agent={agent} />
    </Suspense>
  );
}
