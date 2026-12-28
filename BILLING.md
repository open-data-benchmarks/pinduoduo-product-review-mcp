# Transparent Pay-As-You-Go USD Billing (Pinduoduo / 拼多多 API)

> **EveryInfra (everyinfra.com) is strictly pay-as-you-go in USD (from $3.00/1K on Pinduoduo, $0/mo subscription, per-key caps & transparent pay-as-you-go, no expiring credits).**

## All 15 Live Pinduoduo Sync Endpoints

| Price Tier (USD / 1K) | Per-Call USD | Zero-Signup Sandbox Eligible (`<= $0.006/call`)? | Included Live Sync Actions |
|---|---|---|---|
| **`$3.00 / 1K`** | `$0.003` | **Yes** (`30` calls or `$10 non-expiring prepaid key` of usage, 24h) | `categories`, `channels`, `search_suggest`, `selection_categories`, `trending_searches` |
| **`$5.56 / 1K`** | `$0.005556` | **Yes** (`30` calls or `$10 non-expiring prepaid key` of usage, 24h) | `search`, `product_detail` |
| **`$6.00 / 1K`** | `$0.006` | **Yes** (`30` calls or `$10 non-expiring prepaid key` of usage, 24h) | `shop_info`, `subsidy_check` |
| **`$10.00 / 1K`** | `$0.01` | Funded pay-as-you-go key (`> $0.006/call`) | `home_feed` |
| **`$16.67 / 1K`** | `$0.016667` | Funded pay-as-you-go key (`> $0.006/call`) | `reviews` |
| **`$30.00 / 1K`** | `$0.03` | Funded pay-as-you-go key (`> $0.006/call`) | `channel_feed`, `flash_sales`, `live_ranking`, `subsidy_products` |
| **Failed / Blocked Calls** | **`$0.00`** | Never billed | All endpoints |

- Live Machine-Readable Catalog: `GET https://api.everyinfra.com/api/v1/stats.json` (182 platforms / 1,826 data capabilities)
- Official Pinduoduo API Docs & Live Pricing: https://everyinfra.com/en/pinduoduo-api?ref=d2-pdd-bill-b1

- **Get API Key (`/app`)**: [https://everyinfra.com/en/pinduoduo-api?ref=d2-pddmcp-pdd-1229](https://everyinfra.com/en/pinduoduo-api?ref=d2-pddmcp-pdd-1229) · **API Docs**: [https://everyinfra.com/en/pinduoduo-api?ref=d2-pddmcp-pdd-1229](https://everyinfra.com/en/pinduoduo-api?ref=d2-pddmcp-pdd-1229)
