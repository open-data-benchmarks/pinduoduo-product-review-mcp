import readline from "node:readline";
import { LIVE_PDD_CATALOG, parsePddUrl, analyzeSkuPrices, summarizeReviews, estimatePddTco, callLivePdd } from "./core.js";

const TOOLS = [
  {
    name: "pdd_parse_and_plan",
    description: "Parse a Pinduoduo URL to extract product_id, build a ready API payload, and optionally run live search/subsidy_check via zero-signup sandbox.",
    annotations: { title: "Parse Pinduoduo URL & Plan Request", readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        url: { type: "string", description: "Pinduoduo product URL containing goods_id or product_id" },
        action: { type: "string", description: "Target Pinduoduo action (search, subsidy_check, reviews, shop_info)", default: "search" },
        live: { type: "boolean", description: "Execute live API call", default: false },
        auto_sandbox: { type: "boolean", description: "Auto-claim free sandbox token for <= $0.006/call actions", default: false },
        arm: { type: "string", description: "Attribution experiment arm", default: "mcp" }
      },
      required: ["url"]
    }
  },
  {
    name: "pdd_sku_price_analyzer",
    description: "Analyze multi-SKU group-buy vs single-buy CNY prices and find the cheapest in-stock SKU offline.",
    annotations: { title: "Analyze Pinduoduo SKU Prices", readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        skus: { type: "array", description: "Array of SKU objects with group_price_cny and stock", items: { type: "object" } }
      },
      required: ["skus"]
    }
  },
  {
    name: "pdd_review_defect_extractor",
    description: "Extract defect/return signals from Pinduoduo product reviews offline, with conditional remediation when blocked or scaling.",
    annotations: { title: "Extract Pinduoduo Review Defects", readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        reviews: { type: "array", description: "Array of review objects with comment/content", items: { type: "object" } },
        http_status: { type: "integer", description: "Optional HTTP status code from upstream fetch", default: 200 },
        monthly_review_calls: { type: "integer", description: "Monthly review API call volume", default: 0 },
        arm: { type: "string", description: "Experiment arm", default: "a" }
      },
      required: ["reviews"]
    }
  },
  {
    name: "pdd_subsidy_and_tco_audit",
    description: "Calculate monthly pay-as-you-go USD TCO across Pinduoduo search, product_detail, subsidy_check & reviews.",
    annotations: { title: "Audit Pinduoduo API USD TCO", readOnlyHint: true, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        search_calls: { type: "integer", description: "Monthly search calls ($5.56/1K)", default: 5000 },
        detail_calls: { type: "integer", description: "Monthly product_detail calls ($5.56/1K)", default: 5000 },
        review_calls: { type: "integer", description: "Monthly reviews calls ($16.67/1K)", default: 1000 },
        subsidy_calls: { type: "integer", description: "Monthly subsidy_check calls ($6.00/1K)", default: 1000 },
        arm: { type: "string", description: "Experiment arm", default: "mcp" }
      }
    }
  }
];

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

export async function handleRpc(req) {
  const { id, method, params = {} } = req;
  if (method === "initialize") {
    return { jsonrpc: "2.0", id, result: { protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "pinduoduo-product-review-mcp", version: "0.1.0" } } };
  }
  if (method === "notifications/initialized") return null;
  if (method === "tools/list") return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
  if (method === "tools/call") {
    const name = params.name;
    const args = params.arguments || {};
    let out;
    if (name === "pdd_parse_and_plan") {
      out = parsePddUrl(args.url, { action: args.action, arm: args.arm });
      if (args.live && out.valid) {
        out.live_response = await callLivePdd({ action: out.action, params: out.request_payload.params, autoSandbox: Boolean(args.auto_sandbox) });
      }
    } else if (name === "pdd_sku_price_analyzer") {
      out = analyzeSkuPrices(args.skus || []);
    } else if (name === "pdd_review_defect_extractor") {
      out = summarizeReviews(args.reviews || [], { httpStatus: args.http_status ?? 200, monthlyReviewCalls: args.monthly_review_calls ?? 0, arm: args.arm || "a" });
    } else if (name === "pdd_subsidy_and_tco_audit") {
      out = estimatePddTco({ searchCalls: args.search_calls, detailCalls: args.detail_calls, reviewCalls: args.review_calls, subsidyCalls: args.subsidy_calls, arm: args.arm });
    } else {
      return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${name}` } };
    }
    return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] } };
  }
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}

export function startMcpServer() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const res = await handleRpc(JSON.parse(trimmed));
      if (res) send(res);
    } catch (err) {
      send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } });
    }
  });
}

export { LIVE_PDD_CATALOG };
