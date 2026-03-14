# Open Waves Agent Hub

AI-powered business tools for Open Waves Design — a full-stack web app with 5 specialized Claude-powered agents to manage the entire client lifecycle, from prospecting to ongoing SEO.

## Features

### 5 AI-Powered Agents

| Agent | Purpose |
|-------|---------|
| 🔍 **Client Intake & Audit** | Collect prospect info and generate preliminary website audits with scope-of-work recommendations |
| 📋 **Proposal & Quote Generator** | Generate professional project proposals with itemized pricing, timelines, and next steps |
| ✉️ **Client Communication Drafter** | Draft onboarding emails, project updates, payment reminders, and re-engagement messages |
| 📈 **SEO Recommendations** | Analyze content and deliver keyword strategy, on-page SEO, and local search recommendations |
| ⚔️ **Competitive Analysis** | Compare client sites against competitors to inform design and strategy decisions |

### App Features

- **Streaming responses** — Real-time token-by-token output from Claude
- **Conversation history** — Full persistent history per agent, pinnable
- **Dark/light mode** — Persisted theme preference
- **Markdown rendering** — Full markdown support (headings, lists, code blocks, tables)
- **Export conversations** — Download any conversation as a Markdown file
- **Responsive** — Collapsible sidebar, works on mobile

## Tech Stack

- **Framework:** Next.js 14+ (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Database:** PostgreSQL via Prisma ORM
- **Auth:** NextAuth.js v5 (email/password)
- **AI:** Anthropic Claude API (`claude-sonnet-4-6`)
- **Package manager:** pnpm

## Getting Started

```bash
# 1. Install dependencies
pnpm install

# 2. Configure environment
cp .env.example .env
# Edit .env with your values

# 3. Push database schema
pnpm prisma:push

# 4. Start dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) and create your account.

## Environment Variables

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/agent_hub
ANTHROPIC_API_KEY=sk-ant-your-key-here
NEXTAUTH_SECRET=your-random-secret   # openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000
```

## Deployment (Vercel)

1. Push to GitHub and connect repo to Vercel
2. Set environment variables in Vercel dashboard
3. Add a PostgreSQL database (Vercel Postgres, Neon, or Supabase)
4. Run `pnpm prisma:push` against your production database

## License

MIT
