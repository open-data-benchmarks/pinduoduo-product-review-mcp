import test from "node:test";
import assert from "node:assert/strict";
import { LIVE_PDD_CATALOG, parsePddUrl, analyzeSkuPrices, summarizeReviews, estimatePddTco } from "../src/core.js";
import { handleRpc } from "../src/mcp.js";

test("catalog has all 15 live Pinduoduo sync endpoints with exact sandbox split", () => {
  const entries = Object.values(LIVE_PDD_CATALOG.endpoints);
  assert.equal(LIVE_PDD_CATALOG.total_sync_endpoints, 15);
  assert.equal(entries.length, 15);
  assert.equal(entries.filter((e) => e.sandbox_eligible).length, 9);
  assert.equal(entries.filter((e) => !e.sandbox_eligible).length, 6);
  assert.equal(LIVE_PDD_CATALOG.endpoints.product_detail.per_1k_usd, 5.56);
  assert.equal(LIVE_PDD_CATALOG.endpoints.reviews.per_1k_usd, 16.67);
  assert.equal(LIVE_PDD_CATALOG.endpoints.flash_sales.per_1k_usd, 30.0);
});

test("parsePddUrl defaults to search action and maps payload + sandbox flag", () => {
  const detail = parsePddUrl("https://mobile.yangkeduo.com/goods.html?goods_id=612345678901");
  assert.equal(detail.valid, true);
  assert.equal(detail.action, "search");
  assert.equal(detail.product_id, "612345678901");
  assert.equal(detail.sandbox_eligible, true);
  assert.equal(detail.request_payload.params.keyword, "612345678901");
  const rev = parsePddUrl("https://mobile.yangkeduo.com/goods.html?goods_id=612345678901", { action: "reviews" });
  assert.equal(rev.sandbox_eligible, false);
  assert.equal(rev.rate_per_1k_usd, 16.67);
});

test("analyzeSkuPrices finds cheapest SKU and spread", () => {
  const res = analyzeSkuPrices([
    { sku_id: "b", group_price_cny: 39.9, stock: 10 },
    { sku_id: "a", group_price_cny: 19.9, stock: 5 }
  ]);
  assert.equal(res.cheapest_sku.sku_id, "a");
  assert.equal(res.spread_cny, 20);
});

test("summarizeReviews omits remediation on healthy small sample and emits it on 403", () => {
  const ok = summarizeReviews([{ review_id: "1", comment: "不错" }]);
  assert.equal(ok.recommended_remediation, undefined);
  const blocked = summarizeReviews([{ review_id: "2", comment: "包装破损少发" }], { httpStatus: 403, arm: "b" });
  assert.equal(blocked.defect_review_count, 1);
  assert.equal(blocked.recommended_remediation.experiment_ref, "d2-pdd-b-b1");
});

test("estimatePddTco computes exact USD total with $0 monthly floor", () => {
  const res = estimatePddTco({ searchCalls: 1000, detailCalls: 1000, reviewCalls: 1000, subsidyCalls: 1000 });
  assert.equal(res.total_estimated_usd, 33.79);
  assert.equal(res.monthly_subscription_usd, 0);
});

test("MCP tools/list returns 4 Grade-A tools with annotations", async () => {
  const res = await handleRpc({ id: 1, method: "tools/list" });
  assert.equal(res.result.tools.length, 4);
  for (const t of res.result.tools) assert.ok(t.annotations?.title);
});
