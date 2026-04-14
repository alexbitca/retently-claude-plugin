# Retently Plugin for Claude Cowork

Bring your [Retently](https://retently.com) customer feedback data into Claude. Ask questions in plain language — pull survey responses, identify themes, check NPS and CSAT scores, and explore trends — without leaving your workflow.

## Install in 2 steps

**Step 1** — Download the plugin file:

👉 [**Download retently.plugin**](https://github.com/alexbitca/retently-claude-plugin/raw/main/retently.plugin)

**Step 2** — Open Claude Cowork, go to **Settings → Plugins**, click **Install from file**, and select the downloaded file.

That's it. Once installed, ask Claude to **"Set up Retently"** and it will walk you through saving your API key.

---

## What you can do

- **Browse feedback** — "Show me the latest responses" or "Find detractor responses from last month"
- **Identify themes** — "What are customers complaining about most?"
- **Get your score** — "What's our current NPS?" or "Show me CSAT for Q1"
- **Pull trends** — "How has our NPS trended over 6 months?" or "Show NPS by company"
- **View reports** — "Pull the NPS report for January" or "Break down promoters vs detractors"
- **Browse campaigns** — "List active campaigns" or "How many surveys were sent last week?"

## Setup

### 1. Get your Retently API key

1. Log in to [app.retently.com](https://app.retently.com)
2. Go to **Settings → Integrations → API**
3. Copy your API key

### 2. Save your key

After installing the plugin, ask Claude: **"Set up Retently"**

Claude will save your key to `~/.config/retently/api_key` on your machine. You only need to do this once.

## Skills included

| Skill | What it handles |
|---|---|
| `retently-setup` | First-time API key configuration |
| `retently-feedback` | Browsing responses, finding patterns, theme analysis |
| `retently-reports` | NPS/CSAT/CES scores, trends over time, segment breakdowns |
| `retently-surveys` | Sent surveys, open/response rates, campaign list |

## Requirements

- A Retently account with API access
- Claude Cowork (desktop app)

## Contributing

The plugin source lives in this repo. Each skill is a plain Markdown file in `skills/`. To suggest improvements, open a pull request or file an issue.
