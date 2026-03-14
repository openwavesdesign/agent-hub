"use client";

import { useState, useEffect, FormEvent } from "react";
import { useSession } from "next-auth/react";
import { Save, Eye, EyeOff, KeyRound, User, Info } from "lucide-react";

export default function SettingsPage() {
  const { data: session } = useSession();
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "api">("api");

  useEffect(() => {
    if (session?.user?.name) setName(session.user.name);
    const stored = localStorage.getItem("anthropic_api_key_hint");
    if (stored) setApiKey(stored);
  }, [session]);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    // In production, API key management would be server-side
    // This is a UI hint only — actual key is in server environment
    if (apiKey) localStorage.setItem("anthropic_api_key_hint", apiKey.slice(0, 10) + "...");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex flex-1 flex-col overflow-auto">
      {/* Header */}
      <div className="border-b border-[#1a2540] bg-[#0c1222] px-6 py-4">
        <h1 className="text-lg font-semibold text-[#e8f0fe]">Settings</h1>
        <p className="text-sm text-[#6677aa]">Manage your account and API configuration</p>
      </div>

      <div className="flex flex-1 flex-col gap-6 p-6 max-w-2xl">
        {/* Tabs */}
        <div className="flex gap-1 border-b border-[#1a2540]">
          {(["api", "profile"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
                activeTab === tab
                  ? "border-sky-500 text-sky-400"
                  : "border-transparent text-[#6677aa] hover:text-[#c8d6e5]"
              }`}
            >
              {tab === "api" ? <KeyRound size={14} /> : <User size={14} />}
              {tab === "api" ? "API Configuration" : "Profile"}
            </button>
          ))}
        </div>

        {activeTab === "api" && (
          <div className="flex flex-col gap-5">
            {/* Info banner */}
            <div className="flex gap-3 rounded-lg border border-sky-900 bg-sky-950/40 p-4 text-sm text-sky-300">
              <Info size={16} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Server-side API key configuration</p>
                <p className="mt-1 text-xs text-sky-400">
                  The Anthropic API key is configured in your server environment
                  via the <code className="rounded bg-sky-900/50 px-1 py-0.5">ANTHROPIC_API_KEY</code> environment
                  variable. It is never exposed to the client. Set it in your <code className="rounded bg-sky-900/50 px-1 py-0.5">.env</code> file or hosting platform.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#1a2540] bg-[#0f1a2e] p-5">
              <h2 className="mb-4 text-sm font-semibold text-[#e8f0fe]">
                Environment Variables
              </h2>
              <div className="flex flex-col gap-3 font-mono text-xs">
                {[
                  { key: "ANTHROPIC_API_KEY", desc: "Your Anthropic API key (sk-ant-...)" },
                  { key: "DATABASE_URL", desc: "PostgreSQL connection string" },
                  { key: "NEXTAUTH_SECRET", desc: "Random secret for session signing" },
                  { key: "NEXTAUTH_URL", desc: "Your app URL (e.g. http://localhost:3000)" },
                ].map(({ key, desc }) => (
                  <div key={key} className="flex flex-col gap-0.5">
                    <span className="text-sky-400">{key}</span>
                    <span className="text-[#4455aa]"># {desc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#1a2540] bg-[#0f1a2e] p-5">
              <h2 className="mb-1 text-sm font-semibold text-[#e8f0fe]">Model</h2>
              <p className="mb-3 text-xs text-[#6677aa]">Currently using:</p>
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-green-400" />
                <code className="text-sm text-[#c8d6e5]">claude-sonnet-4-6</code>
              </div>
            </div>
          </div>
        )}

        {activeTab === "profile" && (
          <form onSubmit={handleSave} className="flex flex-col gap-5">
            <div className="rounded-xl border border-[#1a2540] bg-[#0f1a2e] p-5">
              <h2 className="mb-4 text-sm font-semibold text-[#e8f0fe]">
                Account Information
              </h2>

              <div className="flex flex-col gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#8899aa]">
                    Email
                  </label>
                  <input
                    type="email"
                    value={session?.user?.email ?? ""}
                    disabled
                    className="w-full rounded-lg border border-[#263554] bg-[#0c1222] px-3 py-2 text-sm text-[#4455aa] outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#8899aa]">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-[#263554] bg-[#0c1222] px-3 py-2 text-sm text-[#c8d6e5] outline-none focus:border-sky-500"
                    placeholder="Your name"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="flex w-fit items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-600"
            >
              <Save size={14} />
              {saved ? "Saved!" : "Save Changes"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
