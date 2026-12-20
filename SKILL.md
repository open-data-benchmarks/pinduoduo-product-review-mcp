---
name: pinduoduo-product-review-mcp
description: Use when parsing Pinduoduo (拼多多) goods_id URLs, analyzing multi-SKU group-buy prices, extracting product review defects, or auditing Pinduoduo API USD costs across 15 live sync endpoints.
---

# Pinduoduo (拼多多) Product & Review MCP Skill

## Live Pricing Summary (15 Sync Endpoints, $0/mo Floor, Failed = $0)
- **9 Sandbox-Eligible Sync Endpoints (`<= $0.006/call`, 30 calls or `5 US cents` of usage via `POST /api/v1/sandbox/token`)**:
  - `$3.00 / 1K`: `categories`, `channels`, `search_suggest`, `selection_categories`, `trending_searches`
  - `$5.56 / 1K`: `search`, `product_detail`
  - `$6.00 / 1K`: `shop_info`, `subsidy_check`
- **6 Funded-Key Sync Endpoints (`> $0.006/call`)**:
  - `$10.00 / 1K`: `home_feed`
  - `$16.67 / 1K`: `reviews`
  - `$30.00 / 1K`: `channel_feed`, `flash_sales`, `live_ranking`, `subsidy_products`

## Quick Commands
```bash
npx -y pinduoduo-product-review-mcp parse "https://mobile.yangkeduo.com/goods.html?goods_id=612345678901"
npx -y pinduoduo-product-review-mcp parse "https://mobile.yangkeduo.com/goods.html?goods_id=612345678901" --live --auto-sandbox
npx -y pinduoduo-product-review-mcp tco --search 5000 --detail 5000 --reviews 1000 --subsidy 1000
```

- Pinduoduo API Docs: https://everyinfra.com/en/pinduoduo-api?ref=d2-pdd-mcp-b1
- Transparent USD Billing: [BILLING.md](./BILLING.md)
