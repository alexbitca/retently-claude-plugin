---
name: retently-setup
description: >
  Use this skill when the user wants to connect Retently, set up their API key,
  or configure the Retently plugin. Trigger phrases: "connect Retently",
  "set up Retently", "add my Retently API key", "configure Retently",
  "Retently not working", "how do I use Retently".
metadata:
  version: "0.1.0"
---

# Retently Setup

Guide the user through storing their Retently API key so all other skills can authenticate.

## Where to find the API key

Tell the user:
1. Log in to [app.retently.com](https://app.retently.com)
2. Go to **Settings → Integrations → API**
3. Copy the API key shown there

## Storing the key

Once the user shares their key, save it to `~/.config/retently/api_key`:

```bash
mkdir -p ~/.config/retently
echo "THEIR_KEY_HERE" > ~/.config/retently/api_key
chmod 600 ~/.config/retently/api_key
```

Replace `THEIR_KEY_HERE` with the actual key the user provided.

Confirm success:
> Your Retently API key has been saved. You can now ask me things like "What's our current NPS?", "Show me the latest feedback", or "Pull the NPS trend for the last 6 months."

## Verifying the connection

After saving, run a quick test:

```bash
API_KEY=$(cat ~/.config/retently/api_key 2>/dev/null)
curl -s -H "Authorization: api_key $API_KEY" \
  "https://app.retently.com/api/v2/campaigns?limit=1"
```

If the response is valid JSON with campaign data, the connection is working. If it returns a 401 or an error, tell the user the key may be incorrect and ask them to double-check it in Retently.

## Re-configuring

If the user wants to change their key, just run the save step again — it overwrites the existing one.
