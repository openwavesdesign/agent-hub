"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen, Plus, Settings, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import AgentNav from "./AgentNav";
import ConversationList from "./ConversationList";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/utils";
import { getAgent } from "@/lib/agents";

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const params = useParams();
  const searchParams = useSearchParams();
  const agentId = params?.agentId as string | undefined;
  const conversationId = searchParams?.get("conversation") ?? undefined;
  const currentAgent = agentId ? getAgent(agentId) : undefined;

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={cn(
          "fixed inset-0 z-20 bg-black/50 transition-opacity lg:hidden",
          collapsed ? "pointer-events-none opacity-0" : "opacity-100"
        )}
        onClick={() => setCollapsed(true)}
      />

      <aside
        className={cn(
          "fixed left-0 top-0 z-30 flex h-full flex-col border-r border-[#1a2540] bg-[#0c1222] transition-all duration-200 lg:relative lg:z-auto",
          collapsed ? "w-0 overflow-hidden lg:w-14" : "w-64"
        )}
      >
        {/* Logo */}
        <div className="flex h-14 items-center justify-between border-b border-[#1a2540] px-4">
          {!collapsed && (
            <Link href="/dashboard" className="flex flex-col">
              <span className="text-sm font-bold text-white">Open Waves</span>
              <span className="text-[10px] font-medium tracking-widest text-[#0ea5e9]">
                AGENT HUB
              </span>
            </Link>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-[#6677aa] transition-colors hover:bg-[#1a2540] hover:text-white"
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        {!collapsed && (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Agent nav */}
            <div className="py-3">
              <div className="px-4 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#4455aa]">
                Agents
              </div>
              <AgentNav />
            </div>

            {/* Conversation history */}
            {agentId && (
              <div className="flex flex-1 flex-col overflow-hidden border-t border-[#1a2540] py-3">
                <div className="flex items-center justify-between px-4 pb-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-[#4455aa]">
                    History
                  </span>
                  <Link
                    href={`/dashboard/${agentId}`}
                    className="rounded p-0.5 text-[#4455aa] transition-colors hover:text-[#0ea5e9]"
                    title="New conversation"
                  >
                    <Plus size={13} />
                  </Link>
                </div>
                <div className="flex-1 overflow-y-auto scrollbar-thin">
                  <ConversationList
                    agentId={agentId}
                    activeConversationId={conversationId}
                  />
                </div>
              </div>
            )}

            {/* Bottom actions */}
            <div className="border-t border-[#1a2540] p-3">
              <div className="flex items-center gap-1">
                <ThemeToggle />
                <Link
                  href="/settings"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6677aa] transition-colors hover:bg-[#1a2540] hover:text-white"
                  title="Settings"
                >
                  <Settings size={16} />
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6677aa] transition-colors hover:bg-[#1a2540] hover:text-red-400"
                  title="Sign out"
                >
                  <LogOut size={16} />
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
