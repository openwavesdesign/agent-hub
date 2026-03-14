"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { agents } from "@/lib/agents";
import { cn } from "@/lib/utils";

export default function AgentNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1 px-2">
      {agents.map((agent) => {
        const isActive = pathname === `/dashboard/${agent.id}`;
        return (
          <Link
            key={agent.id}
            href={`/dashboard/${agent.id}`}
            className={cn(
              "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
              isActive
                ? "text-white"
                : "text-[#8899aa] hover:bg-[#1a2540] hover:text-[#c8d6e5]"
            )}
            style={
              isActive
                ? {
                    backgroundColor: `${agent.colorHex}18`,
                    borderLeft: `2px solid ${agent.colorHex}`,
                  }
                : {}
            }
          >
            <span className="text-base leading-none">{agent.icon}</span>
            <div className="min-w-0 flex-1">
              <div
                className="font-medium leading-tight"
                style={isActive ? { color: agent.colorHex } : undefined}
              >
                {agent.name}
              </div>
              <div className="mt-0.5 truncate text-xs text-[#6677aa]">
                {agent.description}
              </div>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
