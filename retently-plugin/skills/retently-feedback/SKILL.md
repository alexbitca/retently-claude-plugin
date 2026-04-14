---
name: retently-feedback
description: >
  Use this skill when the user wants to explore or analyze survey responses
  collected in Retently. Trigger phrases: "show me feedback", "latest survey
  responses", "what are customers saying", "find responses from", "identify
  themes", "analyze feedback", "pull responses", "search responses",
  "show detractors", "show promoters", "feedback from campaign",
  "responses from last month".
metadata:
  version: "0.1.0"
---

# Retently Feedback

Query and analyze customer survey responses from Retently.

## Authentication

Load the API key before every call:

```bash
API_KEY=$(cat ~/.config/retently/api_key 2>/dev/null)
if [ -z "$API_KEY" ]; then
  echo "NO_KEY"
fi
```

If the key is missing, stop and tell the user: "Your Retently API key isn't configured yet. Ask me to set up Retently and I'll walk you through it."

## API endpoints

**Base URL:** `https://app.retently.com/api/v2`
**Auth header:** `Authorization: api_key $API_KEY`

### List campaigns (to resolve names to IDs)

```bash
curl -s -H "Authorization: api_key $API_KEY" \
  "https://app.retently.com/api/v2/campaigns"
```

### Get feedback / responses

```bash
curl -s -H "Authorization: api_key $API_KEY" \
  "https://app.retently.com/api/v2/nps/responses?PARAMS"
```

Supported query parameters:

| Param | Description |
|---|---|
| `limit` | Responses per page (default 20, max 100) |
| `page` | Page number (starts at 1) |
| `from` | Start date: YYYY-MM-DD |
| `to` | End date: YYYY-MM-DD |
| `campaign_id` | Filter by campaign |
| `companyId` | Filter by company |
| `score` | Exact score value (0–10 for NPS) |
| `tag` | Filter by tag |

Example — last 30 detractor responses:
```bash
FROM=$(date -d "30 days ago" +%Y-%m-%d 2>/dev/null || date -v-30d +%Y-%m-%d)
curl -s -H "Authorization: api_key $API_KEY" \
  "https://app.retently.com/api/v2/nps/responses?limit=30&from=$FROM"
```

### Get a single response by ID

```bash
curl -s -H "Authorization: api_key $API_KEY" \
  "https://app.retently.com/api/v2/nps/responses/RESPONSE_ID"
```

## Workflow

1. If the user mentions a campaign by name, call the campaigns endpoint first to find its ID.
2. Build the query URL from the user's filters (date range, campaign, score, tag).
3. Run the curl call and parse the JSON response.
4. Present results in a readable format — never dump raw JSON.

## Presenting responses

Format each response as:

> **[Name or email]** — Score: X | [Date]
> "[Comment text, or "No comment provided" if empty]"
> Tags: tag1, tag2

Group by score tier when showing many results:
- **Promoters** (NPS 9–10)
- **Passives** (NPS 7–8)
- **Detractors** (NPS 0–6)

## Identifying themes

When the user asks to "identify themes", "find patterns", or "what are customers saying":

1. Fetch 50–100 recent responses (paginate if needed).
2. Read all comment texts.
3. Group by recurring topics: pricing, onboarding, support, features, reliability, UX, etc.
4. Report: top themes with example quotes, approximate share of mentions, overall sentiment.

## Pagination

When the user says "show more" or "next page", increment the `page` parameter and call again.

## Empty results

If no responses come back, tell the user plainly and suggest widening the date range or removing filters.
