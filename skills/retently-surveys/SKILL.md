---
name: retently-surveys
description: >
  Use this skill when the user asks about sent surveys or wants to browse
  campaigns in Retently. Trigger phrases: "sent surveys", "survey delivery",
  "list campaigns", "show campaigns", "which surveys were sent", "survey status",
  "open rate", "response rate", "active campaigns", "campaign list",
  "what campaigns do I have".
metadata:
  version: "0.1.0"
---

# Retently Surveys & Campaigns

View sent surveys and browse campaigns.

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

### List campaigns

```bash
curl -s -H "Authorization: api_key $API_KEY" \
  "https://app.retently.com/api/v2/campaigns"
```

Optional param: `status` (active / paused / draft), `limit`, `page`.

### Sent surveys

```bash
curl -s -H "Authorization: api_key $API_KEY" \
  "https://app.retently.com/api/v2/nps/surveys/sent"
```

Optional params: `from`, `to` (YYYY-MM-DD), `campaign_id`, `limit`, `page`.

## Presenting campaigns

List each campaign as:

> **Campaign name** (NPS / CSAT / CES) — Status: Active
> Sent: X | Responses: Y | Score: Z

## Presenting sent surveys

Summarise delivery metrics first:

> **123 surveys sent** | Open rate: 45% | Response rate: 28%

Then list individual sends if the user wants detail.

## Connecting to other queries

When the user picks a campaign and then asks for feedback or reports, pass the resolved `campaign_id` to the relevant `retently-feedback` or `retently-reports` calls.
