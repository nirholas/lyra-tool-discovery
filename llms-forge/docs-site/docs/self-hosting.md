# Self Hosting

Deploy llm.energy on your own infrastructure.

---

## Requirements

- Node.js 22.19+ (Node 24 LTS recommended)
- pnpm (recommended)

---

## Clone & Install

```bash
git clone https://github.com/nirholas/lyra-tool-discovery.git
cd lyra-tool-discovery/llms-forge
pnpm install
```

---

## Development

```bash
pnpm dev
```

Open [http://localhost:3001](http://localhost:3001)

---

## Production Build

```bash
pnpm build
pnpm start
```

---

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/nirholas/lyra-tool-discovery/tree/main/llms-forge)

Or via CLI:

```bash
cd llms-forge
vercel --prod
```

---

## Environment Variables

All are optional.

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_SITE_URL` | Public origin, used for canonical URLs, the sitemap and social cards | `https://llm.energy` |
| `ADMIN_KEY` | Enables the admin endpoints (`DELETE`/`POST /api/cache`, `GET /api/sites/suggest`), which require it in the `x-admin-key` header. Use 16+ random characters, e.g. `openssl rand -hex 24`. | unset: admin endpoints disabled |
| `LLMS_FORGE_MAX_FETCH_MB` | Largest remote file the extractor will read, in MB. Larger `llms-full.txt` files fall back to `llms.txt`. Keep it low on serverless hosts with response size limits. | `10` |
| `LLMS_FORGE_ALLOW_PRIVATE_NETWORK` | Set to `true` to let the extractor fetch private and internal addresses (intranet docs). Leave unset on public deployments. | unset |

`pnpm start` serves on port 3001. For another port run `pnpm exec next start -p 8080`.

---

## Security

The extractor fetches URLs that visitors supply, so outbound requests go through
`src/lib/safe-fetch.ts`:

- Only `http`/`https` on ports 80, 443, 8080 and 8443.
- Loopback, private, link-local (including cloud metadata at `169.254.169.254`)
  and other reserved addresses are refused. The check runs on the address the
  socket actually connects to, so DNS rebinding cannot bypass it.
- Redirects are followed manually (at most 5) and each hop is checked again.
- Requests time out after 15 seconds and response bodies are capped at 10 MB
  (`LLMS_FORGE_MAX_FETCH_MB`).

API routes are rate limited per client IP (30 requests a minute, in memory per
server instance). Responses carry a Content Security Policy and the usual
hardening headers.

`GET /api/health` returns `{"status":"ok"}` for uptime checks.

---

## MCP Server

To run the MCP server locally:

```bash
cd llms-forge/mcp-server
pnpm install
pnpm build
pnpm start
```
