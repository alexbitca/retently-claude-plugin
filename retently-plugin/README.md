# Retently Plugin for Claude Cowork

Bring your Retently customer feedback data into Claude. Ask questions in plain language — pull survey responses, identify themes, check NPS and CSAT scores, and explore trends.

## What you can do

- **Browse feedback** — "Show me the latest 20 responses" or "Find all detractor responses from last month"
- **Identify themes** — "What are customers complaining about most?" or "Identify themes in our Enterprise campaign feedback"
- **Get scores** — "What's our current NPS?" or "Show me our CSAT for Q1"
- **Pull trends** — "How has our NPS trended over the last 6 months?" or "Show NPS by company"
- **View reports** — "Pull the NPS report for January" or "Compare promoters vs detractors"
- **Manage surveys** — "List all active campaigns" or "How many surveys were sent last week?"

## Setup

### 1. Get your Retently API key

1. Log in to [app.retently.com](https://app.retently.com)
2. Go to **Settings → Integrations → API**
3. Copy your API key

### 2. Store the key

After installing the plugin, just ask Claude: **"Set up Retently"** and it will walk you through saving your API key securely.

Alternatively, you can do it manually:

```bash
mkdir -p ~/.config/retently
echo "YOUR_API_KEY" > ~/.config/retently/api_key
chmod 600 ~/.config/retently/api_key
```

## Skills

| Skill | Triggered by |
|---|---|
| `retently-setup` | "Set up Retently", "connect Retently", "add my API key" |
| `retently-feedback` | "Show feedback", "latest responses", "identify themes", "find detractors" |
| `retently-reports` | "NPS report", "current score", "trends", "how are we trending" |
| `retently-surveys` | "List campaigns", "sent surveys", "open rate", "response rate" |

## Requirements

- A Retently account with API access
- API key stored via the setup skill (or manually at `~/.config/retently/api_key`)
