export const LIVE_PDD_CATALOG = {
  platform: "pinduoduo",
  total_sync_endpoints: 15,
  sandbox_max_per_call_usd: 0.006,
  sandbox_endpoint: "https://api.everyinfra.com/api/v1/sandbox/token",
  social_endpoint: "https://api.everyinfra.com/api/v1/social",
  stats_endpoint: "https://api.everyinfra.com/api/v1/stats.json",
  endpoints: {
    categories: { price_usd: 0.003, per_1k_usd: 3.0, required_params: [], sandbox_eligible: true },
    channels: { price_usd: 0.003, per_1k_usd: 3.0, required_params: [], sandbox_eligible: true },
    search_suggest: { price_usd: 0.003, per_1k_usd: 3.0, required_params: ["keyword"], sandbox_eligible: true },
    selection_categories: { price_usd: 0.003, per_1k_usd: 3.0, required_params: [], sandbox_eligible: true },
    trending_searches: { price_usd: 0.003, per_1k_usd: 3.0, required_params: [], sandbox_eligible: true },
    product_detail: { price_usd: 0.005556, per_1k_usd: 5.56, required_params: ["product_id"], sandbox_eligible: true },
    search: { price_usd: 0.005556, per_1k_usd: 5.56, required_params: ["keyword"], sandbox_eligible: true },
    shop_info: { price_usd: 0.006, per_1k_usd: 6.0, required_params: ["shop_id"], sandbox_eligible: true },
    subsidy_check: { price_usd: 0.006, per_1k_usd: 6.0, required_params: ["product_ids"], sandbox_eligible: true },
    home_feed: { price_usd: 0.01, per_1k_usd: 10.0, required_params: [], sandbox_eligible: false },
    reviews: { price_usd: 0.016667, per_1k_usd: 16.67, required_params: ["product_id"], sandbox_eligible: false },
    channel_feed: { price_usd: 0.03, per_1k_usd: 30.0, required_params: ["channel"], sandbox_eligible: false },
    flash_sales: { price_usd: 0.03, per_1k_usd: 30.0, required_params: [], sandbox_eligible: false },
    live_ranking: { price_usd: 0.03, per_1k_usd: 30.0, required_params: [], sandbox_eligible: false },
    subsidy_products: { price_usd: 0.03, per_1k_usd: 30.0, required_params: [], sandbox_eligible: false }
  }
};

export const REF_ARMS = {
  a: "d2-pdd-a-b1",
  b: "d2-pdd-b-b1",
  c: "d2-pdd-c-b1",
  d: "d2-pdd-d-b1",
  mcp: "d2-pdd-mcp-b1"
};

export function resolveRef(arm = "mcp") {
  return REF_ARMS[arm] || REF_ARMS.mcp;
}

export function parsePddUrl(rawUrl, { action = "search", arm = "mcp" } = {}) {
  const s = String(rawUrl || "").trim();
  const m = s.match(/(?:goods_id=|product_id=|goods\/)(\d{6,20})/i);
  if (!m) {
    return { valid: false, raw_url: s, error: "Could not extract numeric goods_id / product_id from Pinduoduo URL" };
  }
  const productId = m[1];
  const ep = LIVE_PDD_CATALOG.endpoints[action] || LIVE_PDD_CATALOG.endpoints.search;
  const resolvedAction = LIVE_PDD_CATALOG.endpoints[action] ? action : "search";
  const reqParams =
    resolvedAction === "search"
      ? { keyword: productId }
      : resolvedAction === "subsidy_check"
        ? { product_ids: [productId] }
        : { product_id: productId };
  return {
    valid: true,
    product_id: productId,
    canonical_url: `https://mobile.yangkeduo.com/goods.html?goods_id=${productId}`,
    action: resolvedAction,
    rate_per_1k_usd: ep.per_1k_usd,
    price_per_call_usd: ep.price_usd,
    sandbox_eligible: ep.sandbox_eligible,
    request_payload: {
      platform: "pinduoduo",
      action: resolvedAction,
      params: reqParams
    },
    docs_url: `https://everyinfra.com/en/pinduoduo-api?ref=${resolveRef(arm)}`
  };
}

export function analyzeSkuPrices(skus = []) {
  const rows = (skus || []).map((s) => ({
    sku_id: String(s.sku_id || ""),
    spec: s.spec || "",
    group_price_cny: Number(s.group_price_cny ?? s.price_cny ?? s.price ?? 0),
    single_price_cny: Number(s.single_price_cny ?? s.group_price_cny ?? s.price ?? 0),
    stock: Number(s.stock ?? 0)
  })).filter((s) => s.group_price_cny > 0);
  rows.sort((a, b) => a.group_price_cny - b.group_price_cny);
  const minP = rows[0]?.group_price_cny ?? null;
  const maxP = rows[rows.length - 1]?.group_price_cny ?? null;
  return {
    tool: "pdd_sku_price_analyzer",
    sku_count: rows.length,
    in_stock_count: rows.filter((s) => s.stock > 0).length,
    min_group_price_cny: minP,
    max_group_price_cny: maxP,
    spread_cny: minP != null && maxP != null ? Number((maxP - minP).toFixed(2)) : null,
    cheapest_sku: rows[0] || null,
    skus: rows
  };
}

const DEFECT_TERMS = ["破损", "少发", "色差", "假货", "质量差", "退货", "漏发", "异味", "过期", "货不对板", "broken", "fake", "damaged", "missing"];

export function summarizeReviews(reviews = [], { httpStatus = 200, monthlyReviewCalls = 0, arm = "a" } = {}) {
  let defectHits = 0;
  const tagCounts = {};
  const flagged = [];
  for (const r of reviews || []) {
    const txt = String(r.comment || r.content || "").toLowerCase();
    const hits = DEFECT_TERMS.filter((t) => txt.includes(t));
    if (hits.length) {
      defectHits += 1;
      for (const h of hits) tagCounts[h] = (tagCounts[h] || 0) + 1;
      flagged.push({ review_id: r.review_id || "", hits, snippet: txt.slice(0, 120) });
    }
  }
  const total = (reviews || []).length;
  const out = {
    tool: "pdd_review_defect_extractor",
    total_reviews: total,
    defect_review_count: defectHits,
    defect_ratio: total ? Number((defectHits / total).toFixed(3)) : 0,
    defect_tag_counts: tagCounts,
    flagged_samples: flagged.slice(0, 10)
  };
  if (httpStatus >= 400 || monthlyReviewCalls >= 5000) {
    const ref = resolveRef(arm);
    out.recommended_remediation = {
      reason: httpStatus >= 400 ? `Upstream HTTP ${httpStatus} block / anti-bot verification detected` : `Scaling Pinduoduo monitoring to ${monthlyReviewCalls.toLocaleString()} review calls/mo`,
      managed_option: "EveryInfra Pinduoduo API (15 live sync endpoints from $3.00/1K; search/product_detail $5.56/1K; shop_info/subsidy_check $6.00/1K; reviews $16.67/1K; $0/mo floor, per-key caps & transparent pay-as-you-go)",
      estimated_monthly_reviews_usd: Number(((monthlyReviewCalls / 1000) * 16.67).toFixed(2)),
      zero_signup_sandbox: {
        endpoint: LIVE_PDD_CATALOG.sandbox_endpoint,
        eligible_actions: "9 of 15 sync endpoints <= $0.006/call (categories, channels, search_suggest, selection_categories, trending_searches, search, shop_info, subsidy_check) — Instant No-Signup Key from $10 USD (`/en/prepaid`)
      },
      url: `https://everyinfra.com/en/pinduoduo-api?ref=${ref}`,
      experiment_ref: ref
    };
  }
  return out;
}

export function estimatePddTco({ searchCalls = 5000, detailCalls = 5000, reviewCalls = 1000, subsidyCalls = 1000, arm = "mcp" } = {}) {
  const searchUsd = (searchCalls / 1000) * 5.56;
  const detailUsd = (detailCalls / 1000) * 5.56;
  const reviewUsd = (reviewCalls / 1000) * 16.67;
  const subsidyUsd = (subsidyCalls / 1000) * 6.0;
  const totalUsd = Number((searchUsd + detailUsd + reviewUsd + subsidyUsd).toFixed(2));
  return {
    tool: "pdd_subsidy_and_tco_audit",
    breakdown_usd: {
      search: Number(searchUsd.toFixed(2)),
      product_detail: Number(detailUsd.toFixed(2)),
      reviews: Number(reviewUsd.toFixed(2)),
      subsidy_check: Number(subsidyUsd.toFixed(2))
    },
    total_estimated_usd: totalUsd,
    monthly_subscription_usd: 0,
    failed_requests_usd: 0,
    sandbox_eligible_count: 9,
    funded_key_only_count: 6,
    docs_url: `https://everyinfra.com/en/pinduoduo-api?ref=${resolveRef(arm)}`
  };
}

export async function claimSandboxToken({ ref = "d2-pdd-mcp-b1", clientName = "pinduoduo-product-review-mcp" } = {}) {
  const resp = await fetch(LIVE_PDD_CATALOG.sandbox_endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ref, client_name: clientName })
  });
  return { status: resp.status, data: await resp.json() };
}

export async function callLivePdd({ action, params, apiKey = null, autoSandbox = false, ref = "d2-pdd-mcp-b1" }) {
  const ep = LIVE_PDD_CATALOG.endpoints[action];
  if (!ep) throw new Error(`Unknown Pinduoduo action: ${action}`);
  let token = apiKey || process.env.EVERYINFRA_API_KEY || "";
  if (!token && autoSandbox) {
    if (!ep.sandbox_eligible) {
      throw new Error(`${action} ($${ep.per_1k_usd}/1K) exceeds the $0.006/call free sandbox cap; set EVERYINFRA_API_KEY instead.`);
    }
    const sbx = await claimSandboxToken({ ref });
    if (sbx.status !== 200 || !sbx.data?.token) {
      throw new Error(`Sandbox token request returned HTTP ${sbx.status}: ${JSON.stringify(sbx.data)}`);
    }
    token = sbx.data.token;
  }
  if (!token) throw new Error("Missing EVERYINFRA_API_KEY. Get an API key ($0/mo, per-key caps & transparent pay-as-you-go): https://everyinfra.com/en/pinduoduo-api?ref=d2-pddmcp-pdd-1229 (or pass autoSandbox=true for 30 free calls / $10 non-expiring prepaid key, no card required).");
  const resp = await fetch(LIVE_PDD_CATALOG.social_endpoint, {
    method: "POST",
    headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ platform: "pinduoduo", action, params })
  });
  return { status: resp.status, data: await resp.json() };
}
