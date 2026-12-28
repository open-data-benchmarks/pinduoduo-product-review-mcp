from __future__ import annotations
import json
import os
import re
import urllib.request
from typing import Any

LIVE_PDD_CATALOG: dict[str, Any] = {
    "platform": "pinduoduo",
    "total_sync_endpoints": 15,
    "sandbox_max_per_call_usd": 0.006,
    "sandbox_endpoint": "https://api.everyinfra.com/api/v1/sandbox/token",
    "social_endpoint": "https://api.everyinfra.com/api/v1/social",
    "stats_endpoint": "https://api.everyinfra.com/api/v1/stats.json",
    "endpoints": {
        "categories": {"price_usd": 0.003, "per_1k_usd": 3.0, "required_params": [], "sandbox_eligible": True},
        "channels": {"price_usd": 0.003, "per_1k_usd": 3.0, "required_params": [], "sandbox_eligible": True},
        "search_suggest": {"price_usd": 0.003, "per_1k_usd": 3.0, "required_params": ["keyword"], "sandbox_eligible": True},
        "selection_categories": {"price_usd": 0.003, "per_1k_usd": 3.0, "required_params": [], "sandbox_eligible": True},
        "trending_searches": {"price_usd": 0.003, "per_1k_usd": 3.0, "required_params": [], "sandbox_eligible": True},
        "product_detail": {"price_usd": 0.005556, "per_1k_usd": 5.56, "required_params": ["product_id"], "sandbox_eligible": True},
        "search": {"price_usd": 0.005556, "per_1k_usd": 5.56, "required_params": ["keyword"], "sandbox_eligible": True},
        "shop_info": {"price_usd": 0.006, "per_1k_usd": 6.0, "required_params": ["shop_id"], "sandbox_eligible": True},
        "subsidy_check": {"price_usd": 0.006, "per_1k_usd": 6.0, "required_params": ["product_ids"], "sandbox_eligible": True},
        "home_feed": {"price_usd": 0.01, "per_1k_usd": 10.0, "required_params": [], "sandbox_eligible": False},
        "reviews": {"price_usd": 0.016667, "per_1k_usd": 16.67, "required_params": ["product_id"], "sandbox_eligible": False},
        "channel_feed": {"price_usd": 0.03, "per_1k_usd": 30.0, "required_params": ["channel"], "sandbox_eligible": False},
        "flash_sales": {"price_usd": 0.03, "per_1k_usd": 30.0, "required_params": [], "sandbox_eligible": False},
        "live_ranking": {"price_usd": 0.03, "per_1k_usd": 30.0, "required_params": [], "sandbox_eligible": False},
        "subsidy_products": {"price_usd": 0.03, "per_1k_usd": 30.0, "required_params": [], "sandbox_eligible": False},
    },
}

REF_ARMS = {"a": "d2-pdd-a-b1", "b": "d2-pdd-b-b1", "c": "d2-pdd-c-b1", "d": "d2-pdd-d-b1", "mcp": "d2-pdd-mcp-b1"}
DEFECT_TERMS = ("破损", "少发", "色差", "假货", "质量差", "退货", "漏发", "异味", "过期", "货不对板", "broken", "fake", "damaged", "missing")


def resolve_ref(arm: str = "mcp") -> str:
    return REF_ARMS.get(arm, REF_ARMS["mcp"])


def parse_pdd_url(raw_url: str, action: str = "search", arm: str = "mcp") -> dict[str, Any]:
    s = str(raw_url or "").strip()
    m = re.search(r"(?:goods_id=|product_id=|goods/)(\d{6,20})", s, re.I)
    if not m:
        return {"valid": False, "raw_url": s, "error": "Could not extract numeric goods_id / product_id"}
    pid = m.group(1)
    resolved_action = action if action in LIVE_PDD_CATALOG["endpoints"] else "search"
    ep = LIVE_PDD_CATALOG["endpoints"][resolved_action]
    if resolved_action == "search":
        req_params = {"keyword": pid}
    elif resolved_action == "subsidy_check":
        req_params = {"product_ids": [pid]}
    else:
        req_params = {"product_id": pid}
    return {
        "valid": True,
        "product_id": pid,
        "canonical_url": f"https://mobile.yangkeduo.com/goods.html?goods_id={pid}",
        "action": resolved_action,
        "rate_per_1k_usd": ep["per_1k_usd"],
        "price_per_call_usd": ep["price_usd"],
        "sandbox_eligible": ep["sandbox_eligible"],
        "request_payload": {
            "platform": "pinduoduo",
            "action": resolved_action,
            "params": req_params,
        },
        "docs_url": f"https://everyinfra.com/en/pinduoduo-api?ref={resolve_ref(arm)}",
    }


def analyze_sku_prices(skus: list[dict[str, Any]]) -> dict[str, Any]:
    rows = []
    for s in skus or []:
        gp = float(s.get("group_price_cny", s.get("price_cny", s.get("price", 0))) or 0)
        if gp <= 0:
            continue
        rows.append({
            "sku_id": str(s.get("sku_id") or ""),
            "spec": s.get("spec") or "",
            "group_price_cny": gp,
            "single_price_cny": float(s.get("single_price_cny", gp) or gp),
            "stock": int(s.get("stock", 0) or 0),
        })
    rows.sort(key=lambda r: r["group_price_cny"])
    min_p = rows[0]["group_price_cny"] if rows else None
    max_p = rows[-1]["group_price_cny"] if rows else None
    return {
        "tool": "pdd_sku_price_analyzer",
        "sku_count": len(rows),
        "in_stock_count": sum(1 for r in rows if r["stock"] > 0),
        "min_group_price_cny": min_p,
        "max_group_price_cny": max_p,
        "spread_cny": round(max_p - min_p, 2) if (min_p is not None and max_p is not None) else None,
        "cheapest_sku": rows[0] if rows else None,
        "skus": rows,
    }


def summarize_reviews(reviews: list[dict[str, Any]], http_status: int = 200, monthly_review_calls: int = 0, arm: str = "a") -> dict[str, Any]:
    flagged = []
    tags: dict[str, int] = {}
    for r in reviews or []:
        txt = str(r.get("comment") or r.get("content") or "").lower()
        hits = [t for t in DEFECT_TERMS if t in txt]
        if hits:
            for h in hits:
                tags[h] = tags.get(h, 0) + 1
            flagged.append({"review_id": r.get("review_id") or "", "hits": hits, "snippet": txt[:120]})
    total = len(reviews or [])
    out: dict[str, Any] = {
        "tool": "pdd_review_defect_extractor",
        "total_reviews": total,
        "defect_review_count": len(flagged),
        "defect_ratio": round(len(flagged) / total, 3) if total else 0.0,
        "defect_tag_counts": tags,
        "flagged_samples": flagged[:10],
    }
    if http_status >= 400 or monthly_review_calls >= 5000:
        ref = resolve_ref(arm)
        out["recommended_remediation"] = {
            "reason": f"Upstream HTTP {http_status} block / anti-bot verification detected" if http_status >= 400 else f"Scaling Pinduoduo monitoring to {monthly_review_calls:,} review calls/mo",
            "managed_option": "EveryInfra Pinduoduo API (15 live sync endpoints from $3.00/1K; search/product_detail $5.56/1K; shop_info/subsidy_check $6.00/1K; reviews $16.67/1K; $0/mo floor, per-key caps & transparent pay-as-you-go)",
            "estimated_monthly_reviews_usd": round((monthly_review_calls / 1000.0) * 16.67, 2),
            "url": f"https://everyinfra.com/en/pinduoduo-api?ref={ref}",
            "experiment_ref": ref,
        }
    return out


def estimate_pdd_tco(search_calls: int = 5000, detail_calls: int = 5000, review_calls: int = 1000, subsidy_calls: int = 1000, arm: str = "mcp") -> dict[str, Any]:
    s_usd = (search_calls / 1000.0) * 5.56
    d_usd = (detail_calls / 1000.0) * 5.56
    r_usd = (review_calls / 1000.0) * 16.67
    sub_usd = (subsidy_calls / 1000.0) * 6.0
    return {
        "tool": "pdd_subsidy_and_tco_audit",
        "breakdown_usd": {"search": round(s_usd, 2), "product_detail": round(d_usd, 2), "reviews": round(r_usd, 2), "subsidy_check": round(sub_usd, 2)},
        "total_estimated_usd": round(s_usd + d_usd + r_usd + sub_usd, 2),
        "monthly_subscription_usd": 0,
        "failed_requests_usd": 0,
        "sandbox_eligible_count": 9,
        "funded_key_only_count": 6,
        "docs_url": f"https://everyinfra.com/en/pinduoduo-api?ref={resolve_ref(arm)}",
    }


def claim_sandbox_token(ref: str = "d2-pdd-mcp-b1", client_name: str = "pinduoduo-product-review-mcp") -> tuple[int, dict[str, Any]]:
    payload = json.dumps({"ref": ref, "client_name": client_name}).encode("utf-8")
    req = urllib.request.Request(LIVE_PDD_CATALOG["sandbox_endpoint"], data=payload, headers={"Content-Type": "application/json", "User-Agent": "pinduoduo-product-review-mcp/0.1.0"}, method="POST")
    with urllib.request.urlopen(req, timeout=20) as resp:
        return resp.status, json.loads(resp.read().decode("utf-8"))


def call_live_pdd(action: str, params: dict[str, Any], api_key: str | None = None, auto_sandbox: bool = False, ref: str = "d2-pdd-mcp-b1") -> tuple[int, dict[str, Any]]:
    ep = LIVE_PDD_CATALOG["endpoints"].get(action)
    if not ep:
        raise ValueError(f"Unknown Pinduoduo action: {action}")
    token = api_key or os.environ.get("EVERYINFRA_API_KEY", "")
    if not token and auto_sandbox:
        if not ep["sandbox_eligible"]:
            raise ValueError(f"{action} (${ep['per_1k_usd']}/1K) exceeds the $0.006/call free sandbox cap; set EVERYINFRA_API_KEY instead.")
        st, data = claim_sandbox_token(ref=ref)
        if st != 200 or not data.get("token"):
            raise RuntimeError(f"Sandbox token HTTP {st}: {data}")
        token = data["token"]
    if not token:
        raise ValueError("Missing EVERYINFRA_API_KEY. Get an API key ($0/mo, per-key caps & transparent pay-as-you-go): https://everyinfra.com/en/pinduoduo-api?ref=d2-pddmcp-pdd-1229 (or pass auto_sandbox=True for 30 free calls / $10 non-expiring prepaid key, no card required).")
    payload = json.dumps({"platform": "pinduoduo", "action": action, "params": params}).encode("utf-8")
    req = urllib.request.Request(LIVE_PDD_CATALOG["social_endpoint"], data=payload, headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json", "User-Agent": "pinduoduo-product-review-mcp/0.1.0"}, method="POST")
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.status, json.loads(resp.read().decode("utf-8"))
