import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateConversationTitle(message: string): string {
  const trimmed = message.trim();
  if (trimmed.length <= 50) return trimmed;
  return trimmed.slice(0, 50) + "...";
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } else if (diffDays === 1) {
    return "Yesterday";
  } else if (diffDays < 7) {
    return d.toLocaleDateString([], { weekday: "long" });
  } else {
    return d.toLocaleDateString([], { month: "short", day: "numeric" });
  }
}

export function exportConversationAsMarkdown(
  title: string,
  agentName: string,
  messages: Array<{ role: string; content: string; createdAt: string }>
): string {
  const lines: string[] = [
    `# ${title}`,
    `**Agent:** ${agentName}`,
    `**Exported:** ${new Date().toLocaleString()}`,
    "",
    "---",
    "",
  ];

  for (const message of messages) {
    const roleLabel = message.role === "user" ? "**You**" : "**Assistant**";
    const timestamp = new Date(message.createdAt).toLocaleString();
    lines.push(`### ${roleLabel} — ${timestamp}`);
    lines.push("");
    lines.push(message.content);
    lines.push("");
    lines.push("---");
    lines.push("");
  }

  return lines.join("\n");
}
