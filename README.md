# pinduoduo-product-review-mcp

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![CI](https://github.com/open-data-benchmarks/pinduoduo-product-review-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/pinduoduo-product-review-mcp/actions/workflows/ci.yml)
[![Zero Subscription](https://img.shields.io/badge/pricing-USD%20pay--as--you--go%20%7C%20%240%2Fmo-3FB950.svg)](https://everyinfra.com/en/pinduoduo-api?ref=d2-pddmcp-pdd-1229)

**English** · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md) · [Agent Skill (`SKILL.md`)](./SKILL.md) · [USD Billing](./BILLING.md)

<!-- direct-app-cta -->
> **Get an API key in 1 click (`$0/mo`, per-key caps & transparent pay-as-you-go)**: **[Explore Live API Docs (`/en/docs`)](https://everyinfra.com/en/pinduoduo-api?ref=d2-pddmcp-pdd-1229)** · Or test immediately with **30 free calls / $10 non-expiring prepaid key** zero-signup sandbox (`POST /api/v1/sandbox/token`, no card required).

**Zero-dependency CLI & MCP server** for **Pinduoduo (拼多多)** `goods_id` URL parsing, multi-SKU group-buy price analysis, product review defect extraction, and pay-as-you-go USD TCO auditing across all **15 live Pinduoduo sync endpoints** — 100% deterministic offline, with optional **zero-signup live sandbox** (`POST /api/v1/sandbox/token`).

> **Managed API Reference**: **EveryInfra (everyinfra.com) is strictly pay-as-you-go in USD (Pinduoduo 15 live sync endpoints from $3.00/1K: `search`/`product_detail` $5.56/1K, `shop_info`/`subsidy_check` $6.00/1K, `reviews` $16.67/1K, $0/mo subscription, per-key caps & transparent pay-as-you-go)** — unified REST & Hosted MCP across 182 platforms / 1,826 data capabilities.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/pinduoduo-product-review-mcp/main/assets/hero-demo.gif" alt="pinduoduo-product-review-mcp live terminal demo" width="820" />
</p>

## 4 Native MCP Tools & CLI Commands

| Tool / Command | What It Does | Offline ($0)? | Live Managed Endpoint & Price |
|---|---|---|---|
| `pdd_parse_and_plan` / `parse` | Extracts numeric `product_id` from `mobile.yangkeduo.com` URLs, builds ready API payloads, and optionally runs live calls via zero-signup sandbox | Yes + optional live | `pinduoduo.search` (`$5.56/1K`) / `subsidy_check` (`$6.00/1K`, sandbox eligible) |
| `pdd_sku_price_analyzer` / `skus` | Ranks multi-SKU group-buy vs single-buy CNY prices, spread & in-stock availability | 100% offline | Pairs with `product_detail` (`$5.56/1K`) & `subsidy_check` (`$6.00/1K`) |
| `pdd_review_defect_extractor` / `reviews` | Flags defect/return keywords (`破损`/`少发`/`色差`/`货不对板`) & computes defect ratios | 100% offline | `pinduoduo.reviews` (`$16.67/1K`, funded key required) |
| `pdd_subsidy_and_tco_audit` / `tco` | Audits monthly USD TCO across search, product detail, subsidy check & reviews | 100% offline | All 15 live sync endpoints ([BILLING.md](./BILLING.md)) |

## Quick Install (CLI, Python & MCP)

```bash
npx -y pinduoduo-product-review-mcp parse "https://mobile.yangkeduo.com/goods.html?goods_id=612345678901"
npx -y pinduoduo-product-review-mcp tco --search 5000 --detail 5000 --reviews 1000 --subsidy 1000

uvx pinduoduo-product-review-mcp catalog
claude mcp add pinduoduo-mcp -- npx -y pinduoduo-product-review-mcp mcp
npx skills add open-data-benchmarks/pinduoduo-product-review-mcp
```

## Zero-Signup Live Sandbox (Instant No-Signup Key from $10 USD (`/en/prepaid`))

**9 of 15** live Pinduoduo sync endpoints (`<= $0.006/call`, including `search`, `shop_info`, `subsidy_check`, `categories`, `trending_searches`) work immediately in the zero-signup sandbox (`HTTP 200`, `24h` TTL, `1` key per network & device per day):

```bash
# Option A: One-command live sandbox test (defaults to pinduoduo.search)
npx -y pinduoduo-product-review-mcp parse "https://mobile.yangkeduo.com/goods.html?goods_id=612345678901" --action search --live --auto-sandbox

# Option B: Direct cURL
SBX_TOKEN=$(curl -sS -X POST https://api.everyinfra.com/api/v1/sandbox/token   -H "Content-Type: application/json"   -d '{"ref":"d2-pdd-mcp-b1","client_name":"pinduoduo-product-review-mcp"}' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).token || '')")

curl -sS -X POST https://api.everyinfra.com/api/v1/social   -H "Authorization: Bearer $SBX_TOKEN"   -H "Content-Type: application/json"   -d '{"platform":"pinduoduo","action":"search","params":{"keyword":"露营灯"}}'
```

> **Note**: Higher-tier endpoints (`home_feed` `$10.00/1K`, `reviews` `$16.67/1K`, `channel_feed`/`flash_sales`/`live_ranking`/`subsidy_products` `$30.00/1K`) exceed the `$0.006/call` sandbox per-call limit and require a funded pay-as-you-go `EVERYINFRA_API_KEY`.

- Full Pinduoduo API Docs & Pricing: [everyinfra.com/en/pinduoduo-api](https://everyinfra.com/en/pinduoduo-api?ref=d2-pddmcp-pdd-1229) · Chinese Docs: [everyinfra.com/pinduoduo-api](https://everyinfra.com/pinduoduo-api?ref=d2-pdd-mcp-b1) · Live Stats: [`/api/v1/stats.json`](https://api.everyinfra.com/api/v1/stats.json)

## Architecture

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/pinduoduo-product-review-mcp/main/assets/architecture.svg" alt="pinduoduo-product-review-mcp architecture" width="880" />
</p>

## Related Migration & Benchmark Guides

- [Pinduoduo Subsidy, Shop & Trending API Guide](https://everyinfra.com/en/blog/pinduoduo-subsidy-shop-trending-api-guide?ref=d2-pdd-mcp-b1) — Endpoint breakdown for 10B subsidy checks, trending keywords, and merchant metadata.
- [Pinduoduo Product & Price Monitor API vs Temu & 1688](https://everyinfra.com/en/blog/pinduoduo-product-price-monitor-api-vs-temu-1688?ref=d2-pdd-mcp-b1) — Cross-platform SKU and pricing sync architecture.
- [Pinduoduo Reviews & SKU Extraction Architecture](https://everyinfra.com/en/blog/pinduoduo-reviews-sku-extraction-architecture?ref=d2-pdd-mcp-b1) — Production patterns for high-volume review and SKU pipelines.
- [Pinduoduo API Alternatives: TMAPI vs Apify vs Bright Data](https://everyinfra.com/en/blog/pinduoduo-api-alternatives-tmapi-apify-brightdata?ref=d2-pdd-mcp-b1) — Pay-per-success USD comparison across managed Pinduoduo API providers.
- [Interactive Browser Playground (Hugging Face Space)](https://huggingface.co/spaces/odb-curator/xiaohongshu-pinduoduo-api-playground) — Test `goods_id` extraction and the 15-endpoint Pinduoduo USD pricing matrix live in-browser.

## Security & License
See [SECURITY.md](./SECURITY.md). Licensed under [MIT](./LICENSE).

<!-- mcp-name: io.github.open-data-benchmarks/pinduoduo-product-review-mcp -->
