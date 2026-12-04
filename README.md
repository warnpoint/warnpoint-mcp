<p align="center"><a href="https://warnpoint.com"><img src="https://warnpoint.com/icon-512.png" width="80" alt="WARNPOINT"></a></p>

<h1 align="center">WARNPOINT MCP server</h1>
<p align="center"><b>Live global conflict and instability data for AI assistants</b><br>
Hosted or local · read-only · no API key · <code>https://warnpoint.com/mcp</code></p>
<p align="center"><a href="https://warnpoint.com/?utm_source=badge&utm_medium=embed&utm_campaign=wpi_badge"><img src="https://warnpoint.com/badge/wpi.svg" alt="WARNPOINT Global Threat Index (live)"></a> <a href="https://ai-powered.com/mcp/warnpoint/status"><img src="https://ai-powered.com/badge/warnpoint.svg" alt="WARNPOINT on AI-Powered"></a></p>

---

WARNPOINT tracks armed conflict and instability worldwide from 1,000+ graded news and official sources, updated every 15 minutes. This server gives any MCP client the same data the [live map](https://warnpoint.com/map) shows: the global threat index, country risk scores, located incidents, top news, escalation warnings, internet outages, space weather and satellite before/after imagery of reported strike sites.

Use it two ways: connect to the **hosted server** by URL (nothing to install), or **run it locally** over stdio with `npx` or Docker. Both return the same live data.

## Connect

**Endpoint:** `https://warnpoint.com/mcp` (Streamable HTTP, no authentication)

**Claude (claude.ai / Claude Desktop):** Settings → Connectors → Add custom connector → paste the URL.

**Claude Code**

```bash
claude mcp add --transport http warnpoint https://warnpoint.com/mcp
```

**ChatGPT:** Settings → Connectors → Create (developer mode) → paste the URL, authentication: none.

**Cursor** (`~/.cursor/mcp.json`)

```json
{ "mcpServers": { "warnpoint": { "url": "https://warnpoint.com/mcp" } } }
```

**VS Code** (`.vscode/mcp.json`)

```json
{ "servers": { "warnpoint": { "type": "http", "url": "https://warnpoint.com/mcp" } } }
```

## Run locally (stdio)

For clients that start MCP servers as a local process. Node 18+, no dependencies, no key.

```json
{ "mcpServers": { "warnpoint": { "command": "npx", "args": ["-y", "github:warnpoint/warnpoint-mcp"] } } }
```

Or from a clone:

```bash
git clone https://github.com/warnpoint/warnpoint-mcp && cd warnpoint-mcp
node index.js        # MCP over stdin/stdout
npm test             # smoke test against the live API
```

Or with Docker:

```bash
docker build -t warnpoint-mcp . && docker run -i --rm warnpoint-mcp
```

The local server answers MCP itself and fetches each tool result from WARNPOINT's public API (`WARNPOINT_URL`, default `https://warnpoint.com/mcp`). Limit: 60 requests a minute per address.

## Try it on Glama

[![WARNPOINT MCP server](https://glama.ai/mcp/servers/warnpoint/warnpoint-mcp/badges/card.svg)](https://glama.ai/mcp/servers/warnpoint/warnpoint-mcp)

WARNPOINT is listed on [Glama](https://glama.ai/mcp/servers/warnpoint/warnpoint-mcp). There you can:

- browse the server's tools and check its quality score
- test the server online with the [MCP Inspector](https://glama.ai/mcp/inspector) before installing anything

## Tools

| Tool | What it returns | Arguments |
|---|---|---|
| `get_threat_index` | The WARNPOINT Global Threat Index (WPI, 0–100, five tiers) and what drives it: major conflicts, escalating countries, active warnings | — |
| `list_country_risk` | Countries ranked by instability score (0–100) from the last 24 h of reporting, with tier and report counts | `limit` |
| `get_country` | One country: score and tier, latest headline, incidents in the last 24 h, any internet outage. Name or ISO code | `country` |
| `list_incidents` | Located incidents (strikes, missile and drone attacks, airstrikes, explosions, military movement) in the last 24 h, each with its outlets | `country`, `type`, `limit` |
| `top_news` | Top world-news stories, clustered across outlets and ranked by breadth, recency and severity | `limit` |
| `conflict_warnings` | Escalation scenarios (e.g. Russia–NATO, Iran–Israel, Gulf, Taiwan Strait): level, tripwires tripped, assessment | — |
| `internet_outages` | Ongoing national internet outages (IODA, Georgia Tech) and disruptions confirmed by Cloudflare Radar | — |
| `space_weather` | NOAA space-weather scales (G, R, S), Kp index, 3-day forecast and what it means for GPS, radio and polar flights | — |
| `satellite_watch` | Reported strike sites watched from space: Sentinel-2 / Sentinel-1 before/after pairs and NASA FIRMS heat near each site. Not live imagery | `show` |

## Try asking

- "What's the global threat level right now, and what's driving it?"
- "Which countries are most unstable today?"
- "Any strikes reported in Sudan in the last 24 hours?"
- "Is there an internet outage in Iran?"
- "Show me satellite before/after images of recent strike sites."

## How to cite

Every result links to the WARNPOINT page it came from. Scores are WARNPOINT assessments of reporting, not official figures; incidents are reports, attributed to their outlets. See the [methodology](https://warnpoint.com/methodology) and [editorial standards](https://warnpoint.com/editorial).

## Listings

- Official MCP Registry: `com.warnpoint/warnpoint`
- [Glama server](https://glama.ai/mcp/servers/warnpoint/warnpoint-mcp) (this repository)
- [Glama connector](https://glama.ai/mcp/connectors/com.warnpoint/warnpoint): browse the tools, check the quality score and try the server in Glama's MCP Inspector
- Setup page: [warnpoint.com/mcp](https://warnpoint.com/mcp)

## Embed the live threat index

The badge at the top is live (refreshed every 10 minutes). Put it in your own README or page:

```markdown
[![WARNPOINT Global Threat Index](https://warnpoint.com/badge/wpi.svg)](https://warnpoint.com/?utm_source=badge&utm_medium=embed&utm_campaign=wpi_badge)
```

## License

MIT

## Support

hello@warnpoint.com · [warnpoint.com](https://warnpoint.com) · [X @Warnpoint](https://x.com/Warnpoint)
