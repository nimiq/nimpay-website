# Mini Apps statistics

Independent Cloudflare Worker for `stats.nimpay.app`. The website and mobile client can read the same daily snapshot. [Awesome](https://raw.githubusercontent.com/nimiq/awesome/main/src/data/dist/nimiq-mini-app-catalog.json) remains the source of listings and launch URLs. The service has no wallet or login dependency.

## Local checks

Use Node 24 and pnpm 11.1.3 in `workers/mini-apps-stats`. The nested package and lockfile keep Wrangler out of the website build.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
pnpm migrate
pnpm dev --local
```

The build runs a dry run. The migration targets local D1. Tests use an isolated D1 instance with fixture responses for Awesome and PostHog. To populate the local database with live catalog IDs, run the scheduled handler once in a second terminal.

```sh
curl -fsS http://localhost:8787/cdn-cgi/handler/scheduled
curl -fsS http://localhost:8787/v1/mini-apps/stats.json
```

## Client contract

Start with `GET /v1/mini-apps/stats.json`. Join by exact catalog ID. A response after warm-up might look like this.

```json
{
  "version": 1,
  "generatedAt": "2026-12-15T00:15:00.000Z",
  "throughDay": "2026-12-14",
  "apps": [{
    "id": "nimiq/swapspace",
    "scope": "nimiq/swapspace",
    "activeSaves": 140,
    "uniqueOpens7d": 320,
    "opens7d": 500
  }]
}
```

- Use `activeSaves` for hearts and Most added. Use `uniqueOpens7d` for Trending. It sums distinct device counts **per day**, so the same device can contribute on seven days. Most opened uses `opens7d` with at most five launches per device per day.
- The daily run at 00:15 UTC uses seven complete UTC days for opens. During warm-up it returns IDs and scopes only. Totals round down to tens. A listing needs ten active saves to show hearts and ten device-days to show opens. Missing counts mean unknown. Keep the saved state local and fall back to editorial picks.
- Cache for up to one hour. Revalidate with `If-None-Match`. Ignore snapshots older than 48 hours. A missing or expired snapshot returns 503. Discovery, local saves and launches must work offline.
- Derive `statsId` on the client as lowercase hex SHA-256 of UTF-8 `mini-app-stats:<device identifier>:<scope>`. Use the scope in the snapshot, which usually equals the catalog ID. Wait for a known scope before reporting. Never transmit the device identifier, wallet details, search terms or URLs. A scoped ID is pseudonymous. It can change when a platform resets the identifier.

Send one JSON object per POST with `Content-Type: application/json` and a known content length up to 1024 bytes. No query parameters. Success including a retry returns 204. Invalid input returns 400, 411, 413, 415 or 422. On 422 refresh the catalog and check the scope. Back off on 429 and 5xx. Keep the original timestamps and event IDs on retries for at most seven days.

### POST /v1/mini-apps/saves

```json
{
  "appId": "nimiq/swapspace",
  "statsId": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "action": "save",
  "changedAt": 1797292800000
}
```

Use UTC Unix milliseconds. The service tolerates device clocks up to ten minutes ahead. Send `save` only for an explicit add, `refresh` weekly while still saved, and `remove` on removal. Exclude the default SwapSpace shortcut. Use increasing timestamps per scope. The newest state wins, with removal winning ties. Removed entries retain a tombstone so delayed refreshes cannot revive them. Both states expire after 30 days. Retired catalog IDs still accept removals.

### POST /v1/mini-apps/metrics

```json
{
  "event": "open",
  "day": "2026-12-14",
  "eventId": "34b9bce2-3bd3-4f4a-b221-24d2149ac554",
  "appId": "nimiq/swapspace",
  "statsId": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "source": "hero"
}
```

Use a fresh UUID v4 per occurrence and a UTC date. Report an open once the requested Mini App is presented. Skip failed launches, automatic resume, unlisted URLs and test builds. Count a search on submission or result selection. [Report schemas](src/reports.ts) define the exact enums.

| Event | Additional fields |
| --- | --- |
| open | appId, statsId, source |
| add, remove | appId, source |
| tap, impression | appId, railId, zero-based position |
| catalog_view | tab |
| search | hasResults |
| try | appId, step |
| first_session_end | added, firstAddSource only when added |

Save actions control public hearts. Add and remove metrics measure user actions. Event receipts and daily visitor digests stay in D1 for the current UTC day plus seven previous days. Aggregates expire after 90 days. The Worker uses the connection IP transiently for rate limiting, with 120 reports per minute per Cloudflare location. Client-supplied IDs cannot prove a device is genuine. Treat rankings as approximate and keep them out of awards and payouts.

## Operations

1. Use a separate Worker build rooted here. Limit its watch paths to this directory and exclude it from the website build trigger. Keep the explicit `--config wrangler.jsonc` on Wrangler commands because Nuxt generates its own deploy config.
2. Before deploying, create a dedicated D1 database and replace the all-zero placeholder ID in [wrangler.jsonc](wrangler.jsonc). Run `pnpm exec wrangler d1 migrations apply DB --remote --config wrangler.jsonc` against the intended database. Use separate database, rate-limit namespace, Worker name and domain for staging.
3. Deploy the independent Worker with `pnpm exec wrangler deploy --config wrangler.jsonc`. The first successful scheduled run seeds the eligible IDs. Verify the snapshot before enabling clients. Set `FREEZE_PUBLICATION=true` in Worker configuration to pause publication. Cleanup continues and the previous snapshot expires normally.
4. For a reviewed catalog promotion, assign the new ID the prior stable scope in a D1 migration before the next refresh. Insert it with `active = 0`. The next publication activates it and retires the old ID. Two active listings cannot share a scope. Never infer identity from a name or hostname.
5. PostHog is optional. Configure the Worker secret `POSTHOG_TOKEN` and set `POSTHOG_REGION` to `eu` or `us` for the project. Keep credentials out of plaintext config. Verify provider logs and backup retention before rollout.

PostHog receives only `miniapps_daily` summary events after the retry window closes. Sum `count` by day, metric and segment. The export omits app IDs, positions, receipt digests and scoped identifiers. It skips groups with a nonzero bucket below ten, keeping impressions and taps together for each rail. Each run processes up to five eligible days. If delivery is uncertain, the day remains `pending` in `exports`. Check the destination before marking it `sent` or deleting the pending row for a retry. The public snapshot is committed before the export.
