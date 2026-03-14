"use client";

import type { Agent } from "@/types";

interface EmptyStateProps {
  agent: Agent;
  onStarterPrompt: (prompt: string) => void;
}

export default function EmptyState({ agent, onStarterPrompt }: EmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-12 text-center">
      <div className="flex flex-col items-center gap-3">
        <span className="text-5xl">{agent.icon}</span>
        <h2
          className="text-xl font-semibold"
          style={{ color: agent.colorHex }}
        >
          {agent.name}
        </h2>
        <p className="max-w-sm text-sm text-[#6677aa]">{agent.description}</p>
      </div>

      <div className="flex flex-col gap-2 w-full max-w-md">
        <p className="text-xs font-medium uppercase tracking-wider text-[#4455aa]">
          Try asking...
        </p>
        {agent.starterPrompts.map((prompt) => (
          <button
            key={prompt}
            onClick={() => onStarterPrompt(prompt)}
            className="rounded-lg border border-[#1a2540] bg-[#0f1a2e] px-4 py-3 text-left text-sm text-[#8899aa] transition-colors hover:border-[#263554] hover:text-[#c8d6e5]"
            style={{}}
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}
