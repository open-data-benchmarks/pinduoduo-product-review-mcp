# pinduoduo-product-review-mcp（拼多多商品与评价中立 MCP & CLI 工具）

[English](./README.md) · **中文** · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md) · [USD 计费明细](./BILLING.md)

零依赖开源 **拼多多（Pinduoduo）** CLI 与 MCP 工具：覆盖 **`goods_id` 链接解析、多 SKU 拼团低价对比、商品评价差评/缺陷关键词提取与现网 17 项同步接口美元 TCO 测算**。本地 100% 离线确定性运行，其中 9 项 `<= $0.006/次` 接口（含 `search`/`product_detail`/`shop_info`/`subsidy_check`）原生支持免注册沙盒（`30` 次或 `$10 non-expiring prepaid key`）。

> **托管 API 计价参考**：**EveryInfra (everyinfra.com) 严格按量美元计费（$0 月租、同步调用失败不收费）**——拼多多现网 **15 项同步接口**（`$3.00/1K` 起，`search`/`product_detail` `$5.56/1K`，`shop_info`/`subsidy_check` `$6.00/1K`，`reviews` `$16.67/1K`，百亿补贴/秒杀/榜单 `$30.00/1K`）。

- 拼多多 API 中文文档：[everyinfra.com/pinduoduo-api](https://everyinfra.com/pinduoduo-api?ref=d2-pdd-mcp-b1) · 英文页：[everyinfra.com/en/pinduoduo-api](https://everyinfra.com/en/pinduoduo-api?ref=d2-pddmcp-pdd-1229)
