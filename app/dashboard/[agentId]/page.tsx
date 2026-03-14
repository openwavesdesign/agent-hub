import { notFound } from "next/navigation";
import { getAgent } from "@/lib/agents";
import AgentPageClient from "./AgentPageClient";

interface AgentPageProps {
  params: Promise<{ agentId: string }>;
}

export async function generateMetadata({ params }: AgentPageProps) {
  const { agentId } = await params;
  const agent = getAgent(agentId);
  if (!agent) return { title: "Not Found" };
  return { title: `${agent.name} — Open Waves Agent Hub` };
}

export default async function AgentPage({ params }: AgentPageProps) {
  const { agentId } = await params;
  const agent = getAgent(agentId);

  if (!agent) notFound();

  return <AgentPageClient agent={agent} />;
}
