import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import anthropic, {
  AI_MODEL,
  MAX_TOKENS,
  buildConversationHistory,
} from "@/lib/anthropic";
import { getAgent } from "@/lib/agents";
import { generateConversationTitle } from "@/lib/utils";
import prisma from "@/lib/db";

// Rate limiting: simple in-memory store (use Redis in production)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const limit = rateLimitMap.get(userId);

  if (!limit || now > limit.resetAt) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + 60000 });
    return true;
  }

  if (limit.count >= 20) return false;
  limit.count++;
  return true;
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  if (!checkRateLimit(userId)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait a minute." },
      { status: 429 }
    );
  }

  const { conversationId, agentId, message } = await req.json();

  if (!agentId || !message) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const agent = getAgent(agentId);
  if (!agent) {
    return NextResponse.json({ error: "Invalid agent" }, { status: 400 });
  }

  if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === "sk-ant-your-key-here") {
    return NextResponse.json(
      { error: "Anthropic API key not configured. Please add it in Settings." },
      { status: 503 }
    );
  }

  let conversation;
  let isNewConversation = false;

  try {
    if (conversationId) {
      conversation = await prisma.conversation.findFirst({
        where: { id: conversationId, userId },
      });
      if (!conversation) {
        return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
      }
    } else {
      conversation = await prisma.conversation.create({
        data: {
          userId,
          agentId,
          title: generateConversationTitle(message),
        },
      });
      isNewConversation = true;
    }

    // Save user message
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        role: "user",
        content: message,
      },
    });

    // Fetch conversation history
    const history = await prisma.message.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: "asc" },
    });

    const conversationHistory = buildConversationHistory(history);

    // Create streaming response
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        let fullResponse = "";

        // Send conversation ID for new conversations
        if (isNewConversation) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "conversationId", content: conversation!.id })}\n\n`
            )
          );
        }

        try {
          const anthropicStream = anthropic.messages.stream({
            model: AI_MODEL,
            max_tokens: MAX_TOKENS,
            system: agent.systemPrompt,
            messages: conversationHistory,
          });

          for await (const event of anthropicStream) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta"
            ) {
              const text = event.delta.text;
              fullResponse += text;
              controller.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({ type: "text", content: text })}\n\n`
                )
              );
            }
          }

          // Save assistant message
          await prisma.message.create({
            data: {
              conversationId: conversation!.id,
              role: "assistant",
              content: fullResponse,
            },
          });

          // Generate title if new conversation
          if (isNewConversation && fullResponse) {
            try {
              const titleResponse = await anthropic.messages.create({
                model: AI_MODEL,
                max_tokens: 20,
                system: "Generate a 3-6 word title for this conversation. Return only the title, nothing else.",
                messages: [
                  { role: "user", content: message },
                  { role: "assistant", content: fullResponse },
                ],
              });

              const titleContent = titleResponse.content[0];
              if (titleContent.type === "text") {
                const generatedTitle = titleContent.text.trim().replace(/^["']|["']$/g, "");
                await prisma.conversation.update({
                  where: { id: conversation!.id },
                  data: { title: generatedTitle },
                });
                controller.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({ type: "title", content: generatedTitle })}\n\n`
                  )
                );
              }
            } catch {
              // Title generation failure is non-critical
            }
          }

          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "An error occurred";
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "error", content: errorMessage })}\n\n`
            )
          );
        }

        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
