import Link from "next/link";
import { agents } from "@/lib/agents";

export default function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 p-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-[#e8f0fe]">
          Open Waves Agent Hub
        </h1>
        <p className="mt-2 text-sm text-[#6677aa]">
          AI-powered tools for managing your client lifecycle
        </p>
      </div>

      <div className="grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {agents.map((agent) => (
          <Link
            key={agent.id}
            href={`/dashboard/${agent.id}`}
            className="group flex flex-col gap-3 rounded-xl border border-[#1a2540] bg-[#0f1a2e] p-5 transition-all hover:border-[#263554] hover:bg-[#1a2540]"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{agent.icon}</span>
              <div>
                <h2
                  className="text-sm font-semibold"
                  style={{ color: agent.colorHex }}
                >
                  {agent.name}
                </h2>
              </div>
            </div>
            <p className="text-xs text-[#6677aa] leading-relaxed">
              {agent.description}
            </p>
            <div className="mt-auto flex flex-wrap gap-1.5">
              {agent.starterPrompts.slice(0, 1).map((prompt) => (
                <span
                  key={prompt}
                  className="rounded-md px-2 py-0.5 text-[10px]"
                  style={{
                    backgroundColor: `${agent.colorHex}15`,
                    color: agent.colorHex,
                  }}
                >
                  {prompt.length > 35 ? prompt.slice(0, 35) + "..." : prompt}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
