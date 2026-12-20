from __future__ import annotations
import argparse
import json
import sys
from .core import LIVE_PDD_CATALOG, parse_pdd_url, analyze_sku_prices, summarize_reviews, estimate_pdd_tco, call_live_pdd

TOOLS = [
    {"name": "pdd_parse_and_plan", "description": "Parse Pinduoduo URL to product_id and plan live/sandbox API call.", "inputSchema": {"type": "object", "properties": {"url": {"type": "string"}, "action": {"type": "string"}, "live": {"type": "boolean"}, "auto_sandbox": {"type": "boolean"}}, "required": ["url"]}},
    {"name": "pdd_sku_price_analyzer", "description": "Analyze multi-SKU group-buy CNY prices offline.", "inputSchema": {"type": "object", "properties": {"skus": {"type": "array"}}, "required": ["skus"]}},
    {"name": "pdd_review_defect_extractor", "description": "Extract defect signals from Pinduoduo reviews offline.", "inputSchema": {"type": "object", "properties": {"reviews": {"type": "array"}, "http_status": {"type": "integer"}, "monthly_review_calls": {"type": "integer"}}, "required": ["reviews"]}},
    {"name": "pdd_subsidy_and_tco_audit", "description": "Calculate monthly pay-as-you-go USD TCO across Pinduoduo endpoints.", "inputSchema": {"type": "object", "properties": {"search_calls": {"type": "integer"}, "detail_calls": {"type": "integer"}, "review_calls": {"type": "integer"}, "subsidy_calls": {"type": "integer"}}}},
]


def _run_mcp() -> None:
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        req = json.loads(line)
        rid, method, params = req.get("id"), req.get("method"), req.get("params") or {}
        if method == "initialize":
            res = {"jsonrpc": "2.0", "id": rid, "result": {"protocolVersion": "2024-11-05", "capabilities": {"tools": {}}, "serverInfo": {"name": "pinduoduo-product-review-mcp", "version": "0.1.0"}}}
        elif method == "notifications/initialized":
            continue
        elif method == "tools/list":
            res = {"jsonrpc": "2.0", "id": rid, "result": {"tools": TOOLS}}
        elif method == "tools/call":
            name, args = params.get("name"), params.get("arguments") or {}
            if name == "pdd_parse_and_plan":
                out = parse_pdd_url(args["url"], action=args.get("action", "product_detail"), arm=args.get("arm", "mcp"))
                if args.get("live") and out.get("valid"):
                    st, body = call_live_pdd(out["action"], out["request_payload"]["params"], auto_sandbox=bool(args.get("auto_sandbox")))
                    out["live_response"] = {"status": st, "data": body}
            elif name == "pdd_sku_price_analyzer":
                out = analyze_sku_prices(args.get("skus") or [])
            elif name == "pdd_review_defect_extractor":
                out = summarize_reviews(args.get("reviews") or [], http_status=args.get("http_status", 200), monthly_review_calls=args.get("monthly_review_calls", 0), arm=args.get("arm", "a"))
            elif name == "pdd_subsidy_and_tco_audit":
                out = estimate_pdd_tco(search_calls=args.get("search_calls", 5000), detail_calls=args.get("detail_calls", 5000), review_calls=args.get("review_calls", 1000), subsidy_calls=args.get("subsidy_calls", 1000), arm=args.get("arm", "mcp"))
            else:
                print(json.dumps({"jsonrpc": "2.0", "id": rid, "error": {"code": -32601, "message": f"Unknown tool: {name}"}}), flush=True)
                continue
            res = {"jsonrpc": "2.0", "id": rid, "result": {"content": [{"type": "text", "text": json.dumps(out, ensure_ascii=False, indent=2)}]}}
        else:
            res = {"jsonrpc": "2.0", "id": rid, "error": {"code": -32601, "message": f"Method not found: {method}"}}
        print(json.dumps(res, ensure_ascii=False), flush=True)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="pinduoduo-product-review-mcp")
    sub = parser.add_subparsers(dest="cmd")
    sub.add_parser("mcp")
    sub.add_parser("catalog")
    pp = sub.add_parser("parse")
    pp.add_argument("url")
    pp.add_argument("--action", default="product_detail")
    pp.add_argument("--live", action="store_true")
    pp.add_argument("--auto-sandbox", action="store_true")
    sub.add_parser("tco")
    args = parser.parse_args(argv)
    if args.cmd == "mcp":
        _run_mcp()
    elif args.cmd == "catalog":
        print(json.dumps(LIVE_PDD_CATALOG, indent=2))
    elif args.cmd == "parse":
        out = parse_pdd_url(args.url, action=args.action)
        if args.live and out.get("valid"):
            st, body = call_live_pdd(out["action"], out["request_payload"]["params"], auto_sandbox=args.auto_sandbox)
            out["live_response"] = {"status": st, "data": body}
        print(json.dumps(out, ensure_ascii=False, indent=2))
    elif args.cmd == "tco":
        print(json.dumps(estimate_pdd_tco(), indent=2))
    else:
        parser.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
