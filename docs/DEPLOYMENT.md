# Documentation Site Deployment

The documentation at [https://lyra-tool-discovery.modelcontextprotocol.name](https://lyra-tool-discovery.modelcontextprotocol.name) is the static `docs/` folder hosted on Cloudflare Pages.

| Item | Value |
|------|-------|
| Host | Cloudflare Pages, project `lyra-tool-discovery` |
| Production URL | `https://lyra-tool-discovery.modelcontextprotocol.name` |
| Headers | `docs/_headers` (security headers; `.md` files served as readable text) |
| DNS | Proxied CNAME in the `modelcontextprotocol.name` zone to `lyra-tool-discovery.pages.dev` |

## Deploy

Export `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, then from the repository root:

```bash
npx wrangler@4 pages deploy docs --project-name=lyra-tool-discovery --branch=main
```

Deploys are manual. GitHub Actions is not used for this site.

## Verify

```bash
curl -sI https://lyra-tool-discovery.modelcontextprotocol.name | head -1   # HTTP/2 200
for p in robots.txt sitemap.xml llms.txt llms-full.txt .well-known/security.txt; do
  curl -s -o /dev/null -w "$p %{http_code} %{content_type}\n" https://lyra-tool-discovery.modelcontextprotocol.name/$p
done
curl -s -o /dev/null -w "missing page %{http_code}\n" https://lyra-tool-discovery.modelcontextprotocol.name/no-such-page   # 404 (docs/404.html)
```

Each file should answer 200 with `text/plain` (`application/xml` for the sitemap). A `200 text/html` for any of them, or a 200 for the missing page, means a fallback to `index.html` is answering instead of the real file.

## Crawler access

The host is in the Cloudflare zone `modelcontextprotocol.name`. Cloudflare's managed robots.txt can prepend `Disallow: /` rules for AI crawlers ahead of `docs/robots.txt`. To let them in, open the zone in the Cloudflare dashboard, go to AI Crawl Control, and turn off "Managed robots.txt" and "Block AI bots".

## Rollback

Cloudflare dashboard → Workers & Pages → lyra-tool-discovery → Deployments → pick an earlier production deployment → Rollback.
