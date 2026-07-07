# APM Scheduler

A minimal HTTP dispatch service that proves the core hypothesis: scheduled calls to external endpoints via Vercel cron and manual triggers.

**Phase 1 (this build):** Dispatch logic only. All outcomes logged to console (visible in Vercel Runtime Logs). Cron runs on schedule. Manual trigger endpoint for testing.

**Phase 2 (future):** Supabase-backed run log storage and status dashboard, layered on top without changing the dispatch logic.

## Setup

### Environment Variables

Copy `.env.example` to `.env.development.local` (local dev) or set in Vercel project settings (production):

```
APM_SERVICE_URL=https://your-service.com/endpoint
APM_SERVICE_KEY=your-api-key
CRON_SECRET=your-cron-secret
ADMIN_KEY=your-admin-key
```

### Local Development

```bash
pnpm install
pnpm dev
```

Visit `http://localhost:3000` to see the info page.

## Testing

### Manual Trigger

Test dispatch end-to-end with your local dev server:

```bash
curl -X POST http://localhost:3000/api/trigger \
  -H "Content-Type: application/json" \
  -H "x-admin-key: your-admin-key" \
  -d '{"service":"broadcast","identifier":"620","dryRun":true}'
```

Response includes `outcome`, `http_status`, `duration_ms`, and `error` (if any).

### Dry Run

Pass `dryRun: true` in the body to test without actually hitting the external endpoint. The dispatch function sends the request through anyway with `dry_run: true` in the body—the external service decides what to skip.

## Scheduled Dispatch

Vercel cron invokes `GET /api/cron/broadcast-620` on the schedule defined in `vercel.json`:

```json
{
  "crons": [
    { "path": "/api/cron/broadcast-620", "schedule": "20 5 * * 1-4" }
  ]
}
```

**Schedule:** 05:20 UTC, Monday–Thursday  
**In BST (summer, current):** 06:20 local  
**In GMT (winter, after the schedule is updated per below):** 06:20 local

**Note:** Vercel's Hobby plan cron accuracy is within the scheduled **hour**, not exact minute. For accurate timing at production scale, upgrade to Pro or use an external cron service.

### DST Awareness

The cron schedule does **not** automatically adjust for daylight saving time. When the UK switches from BST to GMT in late October, manually update `vercel.json`:

- **October → November switch:** Change `20 5 * * 1-4` to `20 6 * * 1-4` (shift forward 1 hour)
- **March → April switch:** Change back to `20 5 * * 1-4`

## Dispatch Logic

**Request:**
```json
{
  "service": "broadcast",
  "caller": "vercel|manual-test",
  "identifier": "620",
  "dry_run": false
}
```

**Timeout:** ~8 seconds (AbortController)

**Success outcomes:**
- HTTP 202 → success
- Timeout after body sent → success (fire-and-forget)
- Other 2xx → success

**Error outcomes:**
- 4xx responses → error
- Network error → error
- Abort before body sent → error

**Logging:** Full result object logged to console as JSON, visible in Vercel Runtime Logs.

## Deployment

1. Push to GitHub
2. Connect repo to Vercel
3. Generate a random string yourself for `CRON_SECRET` and `ADMIN_KEY` (e.g. `openssl rand -hex 24`) and set all four env vars in Vercel project settings — Vercel does not generate `CRON_SECRET` for you; it just reads whatever value you set and sends it back as the `Authorization` header on every cron invocation. Nothing needs to be added to the repo itself.
4. Deploy, then trigger manually via `/api/trigger` with `dryRun: true` to confirm the whole chain works before waiting for the actual cron window.

## Files

- `lib/dispatchService.ts` — Core HTTP dispatch with timeout and logging
- `app/api/cron/broadcast-620/route.ts` — Cron endpoint (GET, requires CRON_SECRET)
- `app/api/trigger/route.ts` — Manual test endpoint (POST, requires x-admin-key)
- `vercel.json` — Cron schedule
- `.env.example` — Required environment variables
