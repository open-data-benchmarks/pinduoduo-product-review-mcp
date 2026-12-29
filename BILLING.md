# Transparent Pay-As-You-Go USD Billing (Pinduoduo / 拼多多 API)

> **EveryInfra (everyinfra.com) is strictly pay-as-you-go in USD (from `$3.00/1K` on Pinduoduo, `$0/mo` subscription, non-expiring balance, Failed synchronous calls are not charged).**

## Live Pinduoduo Sync Capabilities (`17` Total)

| Price Tier (USD / 1K) | Per-Call USD | Billing Model | Representative Live Sync Actions |
|---|---|---|---|
| **`$3.00 / 1K`** | `$0.003` | Pay-as-you-go USD (`$0/mo`, instant key from `$10` at `/en/prepaid`) | `categories`, `channels`, `search_suggest`, `selection_categories`, `trending_searches` |
| **`$5.56 / 1K`** | `$0.005556` | Pay-as-you-go USD (`$0/mo`) | `search` |
| **`$6.00 / 1K`** | `$0.006` | Pay-as-you-go USD (`$0/mo`) | `shop_info`, `subsidy_check` |
| **`$10.00 / 1K`** | `$0.01` | Pay-as-you-go USD (`$0/mo`) | `home_feed` |
| **`$16.67 / 1K`** | `$0.016667` | Pay-as-you-go USD (`$0/mo`) | `reviews` |
| **`$30.00 / 1K`** | `$0.03` | Pay-as-you-go USD (`$0/mo`) | `channel_feed`, `flash_sales`, `live_ranking`, `subsidy_products` |
| **Failed Synchronous Calls** | **Not charged** | Failed synchronous calls are not charged | All sync endpoints |

- Live Machine-Readable Catalog: `GET https://api.everyinfra.com/api/v1/social/catalog?platform=pinduoduo` (`183` platforms / `1,872` data capabilities + `17` AI search tools)
- **No-Signup Instant Key (from `$10` USD)**: [https://everyinfra.com/en/prepaid?ref=d2-pddmcp-pdd-1230](https://everyinfra.com/en/prepaid?ref=d2-pddmcp-pdd-1230) · **API Docs**: [https://everyinfra.com/en/pinduoduo-api?ref=d2-pdd-bill-b1](https://everyinfra.com/en/pinduoduo-api?ref=d2-pdd-bill-b1)
