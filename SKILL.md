---
name: pinduoduo-product-review-mcp
description: Use when parsing Pinduoduo (拼多多) goods_id URLs, analyzing multi-SKU group-buy prices, extracting product review defects, or auditing Pinduoduo API USD costs across 17 live capabilities.
---

# Pinduoduo (拼多多) Product & Review MCP Skill

## Live Pricing Summary (`17` Capabilities, `$0/mo` Subscription)
- **`$3.00 / 1K`**: `categories`, `channels`, `search_suggest`, `selection_categories`, `trending_searches`
- **`$5.56 / 1K`**: `search`
- **`$6.00 / 1K`**: `shop_info`, `subsidy_check`
- **`$10.00 / 1K`**: `home_feed`
- **`$16.67 / 1K`**: `reviews`
- **`$30.00 / 1K`**: `channel_feed`, `flash_sales`, `live_ranking`, `subsidy_products`
- **Failed synchronous calls are not charged.** Instant no-signup key from `$10` USD at `https://everyinfra.com/en/prepaid?ref=d2-pdd-mcp-b1`.

## Quick Commands
```bash
uvx pinduoduo-product-review-mcp parse "https://mobile.yangkeduo.com/goods.html?goods_id=612345678901"
uvx pinduoduo-product-review-mcp tco --search 5000 --detail 5000 --reviews 1000 --subsidy 1000
uvx pinduoduo-product-review-mcp catalog
```

- Pinduoduo API Docs: https://everyinfra.com/en/pinduoduo-api?ref=d2-pdd-mcp-b1
- Transparent USD Billing: [BILLING.md](./BILLING.md)
