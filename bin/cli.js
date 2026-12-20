#!/usr/bin/env node
import fs from "node:fs";
import { LIVE_PDD_CATALOG, parsePddUrl, analyzeSkuPrices, summarizeReviews, estimatePddTco, callLivePdd } from "../src/core.js";
import { startMcpServer } from "../src/mcp.js";

function parseArgs(argv) {
  const opts = {};
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) opts[k] = true;
      else { opts[k] = next; i++; }
    } else pos.push(a);
  }
  return { cmd: pos[0] || "help", pos: pos.slice(1), opts };
}

async function main() {
  const { cmd, pos, opts } = parseArgs(process.argv.slice(2));
  if (cmd === "mcp") { startMcpServer(); return; }
  if (cmd === "catalog") { console.log(JSON.stringify(LIVE_PDD_CATALOG, null, 2)); return; }
  if (cmd === "parse") {
    const out = parsePddUrl(opts.url || pos[0] || "https://mobile.yangkeduo.com/goods.html?goods_id=612345678901", { action: opts.action || "product_detail", arm: opts.arm || "mcp" });
    if (opts.live && out.valid) {
      out.live_response = await callLivePdd({ action: out.action, params: out.request_payload.params, autoSandbox: Boolean(opts["auto-sandbox"]) });
    }
    console.log(JSON.stringify(out, null, 2));
    return;
  }
  if (cmd === "skus") {
    const data = opts.file ? JSON.parse(fs.readFileSync(opts.file, "utf8")) : [{ sku_id: "s1", spec: "Standard", group_price_cny: 19.9, single_price_cny: 29.9, stock: 80 }];
    console.log(JSON.stringify(analyzeSkuPrices(data), null, 2));
    return;
  }
  if (cmd === "reviews") {
    const data = opts.file ? JSON.parse(fs.readFileSync(opts.file, "utf8")) : [{ review_id: "r1", comment: "质量很好" }, { review_id: "r2", comment: "包装破损，少发一件" }];
    console.log(JSON.stringify(summarizeReviews(data, { httpStatus: Number(opts.status || 200), monthlyReviewCalls: Number(opts["monthly-calls"] || 0), arm: opts.arm || "a" }), null, 2));
    return;
  }
  if (cmd === "tco") {
    console.log(JSON.stringify(estimatePddTco({
      searchCalls: Number(opts.search || 5000),
      detailCalls: Number(opts.detail || 5000),
      reviewCalls: Number(opts.reviews || 1000),
      subsidyCalls: Number(opts.subsidy || 1000),
      arm: opts.arm || "mcp"
    }), null, 2));
    return;
  }
  console.log("pinduoduo-product-review-mcp v0.1.0: parse <url> [--live --auto-sandbox] | skus | reviews | tco | catalog | mcp");
}

main().catch((err) => { console.error(err.message); process.exit(1); });
