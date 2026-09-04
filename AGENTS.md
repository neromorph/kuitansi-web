# BikinKuitansi — Agent Guide

<!-- ste100: strict -->

This workspace builds digital invoice app for Indonesian MSMEs/self-employed (kuitansi.web.id).

## AI Knowledge Workflow

All AI agents MUST follow workflow in `AGENTS.md`.

### Deja Vu Memory Integration

Uses **pi-dejavu** extension for long-term memory across sessions.

Before re-implementing, re-debugging, or making architectural changes, consult Deja Vu for relevant prior work.

- `memory.search` — find previous implementations, incidents, or discussions.
- `memory.recall` — retrieve full context of a relevant session.
- `memory.recent` — review recent work in this project.
- `memory.explain` — ask why a decision was made.
- `memory.blame` — before modifying unfamiliar files, understand their history.
- `memory.save` — record durable knowledge (architecture decisions, root causes, migration steps, successful debugging outcomes).

Search using specific identifiers:
- exact error messages
- function or class names
- file paths
- resource names
- ticket or issue IDs

Avoid excessive searching. One or two focused searches, review the best result, then continue.

When prior work influences your response, briefly acknowledge it.

### Write for STE100

All output text MUST follow ASD-STE100 Simplified Technical English:
- Use active voice
- Use short sentences (max 20 words)
- Use common words; avoid jargon
- One sentence per line
- State what the system does, not what it is

### Domain Language

Use exact terms from CONTEXT.md:

**Invoice** — the main document (has issue date, due date, bank account).
_Do not use_: Kuitansi, Receipt (technical entity is Invoice, despite brand name).

**Pro Tier** — user who paid one-time via Midtrans. Can save profile, logo, stamp, QRIS, invoice history, no watermark.
_Do not use_: Premium, Subscriber, Subscription.

**Guest** — unauthenticated user. Creates invoices client-side, downloads watermarked PDF. No data saved.
_Do not use_: Free Tier, Anonymous.

### Architecture Quick Reference

- **Astro 7** static site. `output: 'static'`.
- **React 19** components in `src/components/`.
- **Supabase** for auth, database, storage, edge functions.
- **Midtrans** payment gateway (one-time snap token).
- **html2pdf.js** for client-side PDF generation.
- **Tailwind CSS 4** via PostCSS.
- **ADR** in `docs/adr/` — read before making architectural decisions.

### Workflow Steps

1. Read relevant ADR in `docs/adr/` before architectural changes.
2. Read CONTEXT.md for domain language.
3. Check `src/lib/types.ts` for TypeScript types.
4. Check Supabase schema in `supabase/migrations/`.
5. Memory recall (search prior sessions).
6. Tool triggers.
7. Pre-implementation checks.
8. "Do Not Guess" policy for hallucinations.

**Do not skip this workflow.** Violations are a breach of workspace standards.

### CONTEXT.md as Project Memory

CONTEXT.md is the canonical project memory file. Every agent MUST:

1. **READ** CONTEXT.md at session start (after step 1 in Workflow Steps)
2. **UPDATE** CONTEXT.md at session end with:
   - Files modified or created
   - Schema changes (new tables, columns, indexes)
   - Auth config changes (email, OAuth, rate limits)
   - Environment variables, secrets, API keys
   - Known issues, workarounds, gotchas
   - Test user credentials
   - Deployment status (local / production)
   - Decisions made and their rationale
3. Source domain language from CONTEXT.md — update it when terms change

This replaces scattered notes across sessions. One file. Always current.

**Violation**: Any agent that makes a change without updating CONTEXT.md.

## Self-Hosted Supabase (nisnmfd) — Migration Target

Supabase stack self-hosted on `nisnmfd` (Ubuntu 24.04, 185.197.250.97 public, 100.119.164.5 tailnet). Used to replace Supabase cloud plan for BikinKuitansi.

### Access

| Service | URL | Notes |
|---------|-----|-------|
| API (Kong) | `https://api.kuitansi.web.id` | Cloudflare proxy OFF, Traefik TLS |
| Studio (dashboard) | `https://studio.kuitansi.web.id` | Tailnet-only (100.119.164.5), CGNAT |
| DB (Postgres) | Internal only (`db:5432` on `supabase_default` network) | Not exposed externally |

### SSH Access

```
ssh nisnmfd-tailscale   # HostName 100.119.164.5, User mufid, IdentityFile ~/.ssh/personal
cd ~/supabase
docker compose ps        # check status
docker compose up -d     # restart all
```

### Directory Layout on nisnmfd

```
~/supabase/
  docker-compose.yml          # upstream official Supabase compose
  docker-compose.override.yml # thin Traefik/network overrides
  .env                        # generated secrets (KEEP REDACTED)
  .env.old                    # previous env backup
  volumes/
    db/                       # Postgres PGDATA (persistent)
    pooler/                   # Supavisor config
```

### Current Status (all healthy as of session end)

| Container | Status |
|-----------|--------|
| supabase-db | Up (healthy) |
| supabase-kong | Up (healthy, port 8000) |
| supabase-auth | Up (healthy) |
| supabase-rest | Up (healthy) |
| supabase-storage | Up (healthy) |
| supabase-pooler | Up (healthy) |
| supabase-realtime | Up (healthy) |
| supabase-studio | Up (healthy, port 3000) |
| supabase-meta | Up (healthy) |
| supabase-edge-functions | Up (healthy) |
| supabase-imgproxy | Up (healthy) |

### Key Environment Variables (.env)

- `POSTGRES_HOST` / `POSTGRES_PORT` — bound to `127.0.0.1` ( Traefik only)
- `DASHBOARD_USERNAME` / `DASHBOARD_PASSWORD` — from `generate-keys.sh` output
- `JWT_SECRET`, `JWT_EXPIRY` — auth signing
- `VAULT_ENC_KEY` — 16 ASCII chars, AES-128 key for pooler
- `REALTIME_DB_ENC_KEY` — 16 ASCII chars, AES-128 key for realtime
- `ANON_KEY` / `SERVICE_KEY` — Supabase API keys
- `STUDIO_PASSWORD` — hashed dashboard password

### Override File (`docker-compose.override.yml`)

- `kong` + `studio`: exposed via Traefik (`traefik_web` external network)
- All other services: `traefik.enable=false`
- DB ports: `127.0.0.1:5432`, Kong: `127.0.0.1:8000`
- No custom DNS override needed (Docker embedded DNS works)

### DNS Records (Cloudflare)

- `api.kuitansi.web.id` → A `185.197.250.97` (proxy OFF)
- `studio.kuitansi.web.id` → A `100.119.164.5` (tailnet only, no proxy)

### Migration Notes (cloud → self-hosted)

- The invoice-generator project currently uses Supabase cloud.
- Migration target is this self-hosted instance.
- Need to: export cloud DB schema/data, import into self-hosted `supabase` DB, update `SUPABASE_URL`/`SUPABASE_KEY` in invoice-generator `.env`.
- Studio credentials and API keys are in `~/supabase/.env` on nisnmfd.
- Do **not** commit `.env` or real secrets to any repo.

## Subagent Workflow

Use structured subagent delegation for complex tasks:

### Flow: `clarify → planner → worker → fresh reviewers → worker`

1. **Clarify** — Understand the request fully. Ask questions, surface assumptions, confirm scope.
2. **Planner** — Create a detailed implementation plan (written to a temp file or note).
3. **Worker** — Execute the plan. Spawn a fresh-context worker subagent.
4. **Fresh Reviewers** — Independent reviewer subagents (fresh context, read-only).
5. **Worker** — Address reviewer feedback. Iterate until reviewers pass.

### Implementation

```typescript
// Clarify → Plan
const plan = await clarifyAndPlan(task);

// Worker
await subagent({ agent: "worker", task: plan, context: "fresh" });

// Fresh Reviewers (parallel)
await subagent({
  tasks: [
    { agent: "reviewer", task: `Review: ${plan}`, context: "fresh" },
  ],
  concurrency: 2,
});

// Address feedback → Worker iteration
await subagent({ agent: "worker", task: `Address: ${reviewNotes}`, context: "fresh" });
```

### When to Use

Use this workflow when:
- Task has multiple moving parts or unclear scope.
- Implementation and review should be isolated.
- Complex features, refactors, or architectural decisions.

Skip and do inline when:
- Quick fixes, one-liners, or clearly scoped tasks.
- Time-sensitive actions.
- Files already understood and path is obvious.
