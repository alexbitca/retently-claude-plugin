---
name: retently-reports
description: >
  Use this skill when the user wants scores, reports, or trends from Retently.
  Trigger phrases: "NPS report", "CSAT report", "what is our NPS", "current NPS",
  "current score", "NPS trend", "trends report", "score over time",
  "how are we trending", "show trends", "CES report", "NPS breakdown",
  "promoters vs detractors", "performance by company", "segment trends",
  "compare campaigns", "pull the report".
metadata:
  version: "0.1.0"
---

# Retently Reports & Metrics

Pull NPS, CSAT, CES scores, trends, and reports from Retently.

## Authentication

Load the API key before every call:

```bash
API_KEY=$(cat ~/.config/retently/api_key 2>/dev/null)
if [ -z "$API_KEY" ]; then
  echo "NO_KEY"
fi
```

If the key is missing, stop and tell the user to run the Retently setup first.

## API endpoints

**Base URL:** `https://app.retently.com/api/v2`
**Auth header:** `Authorization: api_key $API_KEY`

### Latest score

```bash
curl -s -H "Authorization: api_key $API_KEY" \
  "https://app.retently.com/api/v2/analytics/score"
```

Optional param: `campaign_id=ID` to scope to a specific campaign.

### Report for a time period

```bash
curl -s -H "Authorization: api_key $API_KEY" \
  "https://app.retently.com/api/v2/analytics/reports?from=YYYY-MM-DD&to=YYYY-MM-DD"
```

Optional params: `campaign_id`, `type` (nps / csat / ces).

### Score trend over time

```bash
curl -s -H "Authorization: api_key $API_KEY" \
  "https://app.retently.com/api/v2/analytics/trends?from=YYYY-MM-DD&to=YYYY-MM-DD&period=month"
```

Supported `period` values: `day`, `week`, `month`, `quarter`.
Optional params: `campaign_id`, `type` (nps / csat / ces).

### Trends grouped by segment

```bash
curl -s -H "Authorization: api_key $API_KEY" \
  "https://app.retently.com/api/v2/analytics/trends/group?from=YYYY-MM-DD&to=YYYY-MM-DD&group_by=company"
```

Optional params: `campaign_id`.

### List campaigns (to resolve names to IDs)

```bash
curl -s -H "Authorization: api_key $API_KEY" \
  "https://app.retently.com/api/v2/campaigns"
```

## Choosing the right endpoint

| User asks for | Endpoint |
|---|---|
| "What's our NPS right now?" | `/analytics/score` |
| "NPS report for Q1" | `/analytics/reports` with `from`/`to` |
| "How has NPS changed over 6 months?" | `/analytics/trends` with `period=month` |
| "NPS by company / segment" | `/analytics/trends/group` |

## Presenting scores

### Latest score

> **NPS: 42** (based on 312 responses)
> Promoters: 58% | Passives: 26% | Detractors: 16%

For CSAT:
> **CSAT: 4.2 / 5** (86% satisfaction, based on 145 responses)

### Trends

Present as a narrative, not a raw number dump:

> "Your NPS climbed from 28 in January to 41 in March — a gain of 13 points. The sharpest jump was February to March."

Include a simple table when showing multiple periods:

| Period | NPS | Responses |
|--------|-----|-----------|
| Jan    | 28  | 89        |
| Feb    | 33  | 102       |
| Mar    | 41  | 118       |

### Grouped trends

When showing data by company or segment, highlight the top 3 and bottom 3 performers, then list the rest.

## Score benchmarks

**NPS:** Below 0 = needs work | 0–30 = good | 30–70 = great | 70+ = world class
**CSAT:** Below 70% = needs work | 70–85% = good | 85–94% = great | 95%+ = excellent
