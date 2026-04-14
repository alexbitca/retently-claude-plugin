#!/usr/bin/env node
/**
 * Retently MCP Server
 * Wraps the Retently API v2 for use with Claude Cowork.
 * Requires RETENTLY_API_KEY environment variable.
 */

const https = require("https");
const readline = require("readline");

const API_KEY = process.env.RETENTLY_API_KEY;
const BASE_URL = "app.retently.com";
const API_BASE = "/api/v2";

// ─── Minimal JSON-RPC / MCP stdio transport ─────────────────────────────────

const rl = readline.createInterface({ input: process.stdin });
const pending = new Map();

function send(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

function makeError(id, code, message) {
  send({ jsonrpc: "2.0", id, error: { code, message } });
}

// ─── HTTP helper ─────────────────────────────────────────────────────────────

function retentlyRequest(path, params = {}) {
  return new Promise((resolve, reject) => {
    if (!API_KEY) {
      return reject(
        new Error(
          "RETENTLY_API_KEY is not set. Please configure your API key."
        )
      );
    }

    const qs = new URLSearchParams(params).toString();
    const fullPath = `${API_BASE}${path}${qs ? "?" + qs : ""}`;

    const options = {
      hostname: BASE_URL,
      path: fullPath,
      method: "GET",
      headers: {
        Authorization: `api_key ${API_KEY}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode >= 400) {
            reject(
              new Error(
                `API error ${res.statusCode}: ${parsed.message || data}`
              )
            );
          } else {
            resolve(parsed);
          }
        } catch {
          reject(new Error(`Failed to parse response: ${data}`));
        }
      });
    });

    req.on("error", reject);
    req.end();
  });
}

// ─── Tool definitions ─────────────────────────────────────────────────────────

const TOOLS = [
  {
    name: "get_feedback",
    description:
      "Retrieve survey responses / feedback collected in Retently. Supports filtering by date range, campaign, score, tag, and company. Returns paginated results.",
    inputSchema: {
      type: "object",
      properties: {
        limit: {
          type: "number",
          description: "Number of results per page (default 20, max 100).",
        },
        page: { type: "number", description: "Page number (starts at 1)." },
        from: {
          type: "string",
          description:
            "Start date filter in YYYY-MM-DD format (e.g. 2024-01-01).",
        },
        to: {
          type: "string",
          description: "End date filter in YYYY-MM-DD format.",
        },
        campaign_id: {
          type: "string",
          description: "Filter responses by a specific campaign ID.",
        },
        companyId: {
          type: "string",
          description: "Filter responses by a specific company ID.",
        },
        score: {
          type: "number",
          description: "Filter by NPS score (0-10) or CSAT score.",
        },
        tag: { type: "string", description: "Filter responses by tag name." },
      },
    },
  },
  {
    name: "get_feedback_by_id",
    description:
      "Retrieve a single survey response by its unique ID. Returns full details including score, comment, respondent info, and metadata.",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "The unique ID of the feedback/response.",
        },
      },
      required: ["id"],
    },
  },
  {
    name: "get_latest_score",
    description:
      "Get the latest NPS or CSAT score for the account. Returns current score, number of respondents, and score breakdown (promoters, passives, detractors for NPS).",
    inputSchema: {
      type: "object",
      properties: {
        campaign_id: {
          type: "string",
          description: "Get the latest score for a specific campaign.",
        },
      },
    },
  },
  {
    name: "get_reports",
    description:
      "Pull NPS or CSAT reports with aggregated metrics, score breakdowns, and response counts for a given time period.",
    inputSchema: {
      type: "object",
      properties: {
        from: {
          type: "string",
          description: "Start date in YYYY-MM-DD format.",
        },
        to: { type: "string", description: "End date in YYYY-MM-DD format." },
        campaign_id: {
          type: "string",
          description: "Scope the report to a specific campaign.",
        },
        type: {
          type: "string",
          enum: ["nps", "csat", "ces"],
          description: "Type of report to pull (nps, csat, or ces).",
        },
      },
    },
  },
  {
    name: "get_trends",
    description:
      "Retrieve score trend data over time showing how NPS, CSAT, or CES scores have changed. Useful for identifying improvement or decline patterns.",
    inputSchema: {
      type: "object",
      properties: {
        from: {
          type: "string",
          description: "Start date in YYYY-MM-DD format.",
        },
        to: { type: "string", description: "End date in YYYY-MM-DD format." },
        period: {
          type: "string",
          enum: ["day", "week", "month", "quarter"],
          description: "Grouping period for trend data.",
        },
        campaign_id: {
          type: "string",
          description: "Scope trends to a specific campaign.",
        },
        type: {
          type: "string",
          enum: ["nps", "csat", "ces"],
          description: "Score type for the trend.",
        },
      },
    },
  },
  {
    name: "get_trends_group",
    description:
      "Get trends data grouped by a dimension such as company, tag, or custom attribute. Useful for comparing performance across different segments.",
    inputSchema: {
      type: "object",
      properties: {
        from: {
          type: "string",
          description: "Start date in YYYY-MM-DD format.",
        },
        to: { type: "string", description: "End date in YYYY-MM-DD format." },
        group_by: {
          type: "string",
          description:
            "Dimension to group by (e.g. company, tag, custom attribute name).",
        },
        campaign_id: {
          type: "string",
          description: "Scope to a specific campaign.",
        },
      },
    },
  },
  {
    name: "get_sent_surveys",
    description:
      "Retrieve a list of surveys that have been sent to contacts, including delivery status, open rates, and response rates.",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "number", description: "Number of results per page." },
        page: { type: "number", description: "Page number." },
        from: {
          type: "string",
          description: "Start date filter in YYYY-MM-DD format.",
        },
        to: {
          type: "string",
          description: "End date filter in YYYY-MM-DD format.",
        },
        campaign_id: {
          type: "string",
          description: "Filter by a specific campaign.",
        },
      },
    },
  },
  {
    name: "get_campaigns",
    description:
      "List all survey campaigns in the Retently account, including their name, type (NPS/CSAT/CES), status, and configuration.",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "number", description: "Number of results per page." },
        page: { type: "number", description: "Page number." },
        status: {
          type: "string",
          enum: ["active", "paused", "draft"],
          description: "Filter campaigns by status.",
        },
      },
    },
  },
];

// ─── Tool handlers ────────────────────────────────────────────────────────────

async function callTool(name, args) {
  switch (name) {
    case "get_feedback": {
      const params = {};
      if (args.limit) params.limit = args.limit;
      if (args.page) params.page = args.page;
      if (args.from) params.from = args.from;
      if (args.to) params.to = args.to;
      if (args.campaign_id) params.campaign_id = args.campaign_id;
      if (args.companyId) params.companyId = args.companyId;
      if (args.score !== undefined) params.score = args.score;
      if (args.tag) params.tag = args.tag;
      return await retentlyRequest("/nps/responses", params);
    }

    case "get_feedback_by_id": {
      return await retentlyRequest(`/nps/responses/${args.id}`);
    }

    case "get_latest_score": {
      const params = {};
      if (args.campaign_id) params.campaign_id = args.campaign_id;
      return await retentlyRequest("/analytics/score", params);
    }

    case "get_reports": {
      const params = {};
      if (args.from) params.from = args.from;
      if (args.to) params.to = args.to;
      if (args.campaign_id) params.campaign_id = args.campaign_id;
      if (args.type) params.type = args.type;
      return await retentlyRequest("/analytics/reports", params);
    }

    case "get_trends": {
      const params = {};
      if (args.from) params.from = args.from;
      if (args.to) params.to = args.to;
      if (args.period) params.period = args.period;
      if (args.campaign_id) params.campaign_id = args.campaign_id;
      if (args.type) params.type = args.type;
      return await retentlyRequest("/analytics/trends", params);
    }

    case "get_trends_group": {
      const params = {};
      if (args.from) params.from = args.from;
      if (args.to) params.to = args.to;
      if (args.group_by) params.group_by = args.group_by;
      if (args.campaign_id) params.campaign_id = args.campaign_id;
      return await retentlyRequest("/analytics/trends/group", params);
    }

    case "get_sent_surveys": {
      const params = {};
      if (args.limit) params.limit = args.limit;
      if (args.page) params.page = args.page;
      if (args.from) params.from = args.from;
      if (args.to) params.to = args.to;
      if (args.campaign_id) params.campaign_id = args.campaign_id;
      return await retentlyRequest("/nps/surveys/sent", params);
    }

    case "get_campaigns": {
      const params = {};
      if (args.limit) params.limit = args.limit;
      if (args.page) params.page = args.page;
      if (args.status) params.status = args.status;
      return await retentlyRequest("/campaigns", params);
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

// ─── MCP protocol handler ─────────────────────────────────────────────────────

rl.on("line", async (line) => {
  let msg;
  try {
    msg = JSON.parse(line.trim());
  } catch {
    return;
  }

  const { id, method, params } = msg;

  try {
    if (method === "initialize") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "retently", version: "0.1.0" },
        },
      });
    } else if (method === "notifications/initialized") {
      // no-op
    } else if (method === "tools/list") {
      send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
    } else if (method === "tools/call") {
      const { name, arguments: args = {} } = params;
      try {
        const result = await callTool(name, args);
        send({
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
          },
        });
      } catch (err) {
        send({
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: `Error: ${err.message}` }],
            isError: true,
          },
        });
      }
    } else if (id !== undefined) {
      makeError(id, -32601, `Method not found: ${method}`);
    }
  } catch (err) {
    if (id !== undefined) makeError(id, -32603, err.message);
  }
});

process.on("uncaughtException", (err) => {
  process.stderr.write(`Uncaught: ${err.message}\n`);
});
