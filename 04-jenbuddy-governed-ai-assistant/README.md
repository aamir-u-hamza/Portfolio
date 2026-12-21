# 🛡️ JenBuddy: A Governed AI Assistant for Insurance Brokers

**An internal AI assistant that answers broker and underwriter questions from grounded product documents, classifies every query, sends compliance questions to a human, and turns every conversation into management information.** It's built end to end on the Microsoft stack, plus a custom MCP server that I built with Claude Code.

> **Independent portfolio demo.** Built as an interview demonstration for a UK insurance broker. Not affiliated with, endorsed by or deployed at that company. All data is synthetic.

![JenBuddy usage dashboard in Power BI](screenshots/14-power-bi-dashboard.jpg)

📸 **[See all 16 build screenshots](TECHNICAL-GUIDE.md#appendix-screenshots)**: the agent, the Workflows canvas, the SharePoint log, Fabric, Power BI and the MCP server.

---

## Architecture

```
User (broker / underwriter)
   │ natural-language question
   ▼
LAYER 1  Copilot Studio declarative agent ── RAG over product guide (SharePoint PDF) + public website
   │
   ▼
LAYER 2  Copilot Studio Workflows canvas
         profile lookup → session ID → M365 Copilot classifier → If/Else
         ├─ Claims question  → flag
         ├─ Compliance       → Human Review (email approval)
         └─ General          → respond
   │
   ▼
CAPTURE   SharePoint list: typed audit trail (intent class, review status)
DATA      Fabric Dataflow Gen2 → Lakehouse (Delta / OneLake) → DirectLake semantic model
ANALYTICS Power BI: adoption, top questions, knowledge gaps
REVIEW    Power Apps: manager review screen
INTEGRATION  Custom MCP server on n8n: read-only claims + usage-log tools
```

## The MCP server: built by AI, consumed by AI

The claims database is exposed as a **Model Context Protocol** server (n8n MCP Server Trigger, Streamable HTTP) with four **read-only** tools: `lookup_claim`, `claim_history` (with automatic fraud/review flags), `search_usage_log` and `usage_stats`. Claude Code built, validated and deployed it through the n8n MCP API in about 10 minutes, and Copilot Studio consumes it as an agent tool.

```
Claude Code ──MCP──▶ n8n   (build and deploy)
JenBuddy    ──MCP──▶ n8n   (use at runtime)
```

**Guardrail by construction:** the server has no write tools at all, which is a stronger control than telling the model "don't change data".

## Repository contents

| Path | What it is |
|---|---|
| [`agent/`](agent/) | Copilot Studio declarative agent manifest, system instructions and the usage-logging action |
| [`mcp-server/claims-db-mcp-server.json`](mcp-server/claims-db-mcp-server.json) | n8n MCP server: four read-only tools over synthetic claims data |
| [`mcp-server/claimflow-triage-demo.json`](mcp-server/claimflow-triage-demo.json) | Multi-agent claims triage (fraud, cover and value sub-agents) using the Claude API |
| [`data/`](data/) | Synthetic claims data and 12 months of simulated usage logs |
| [`diagrams/`](diagrams/) | Architecture diagrams (open with draw.io or the VS Code Draw.io extension) |
| [`TECHNICAL-GUIDE.md`](TECHNICAL-GUIDE.md) | Full solution architecture, Responsible AI controls, evaluation, lessons learned, screenshot appendix |
| [`screenshots/`](screenshots/) | 16 build screenshots from the submitted guide |

## Responsible AI controls

- Grounded answers only, with sources; refuses when the documents don't cover the question
- Compliance queries always go to **Human Review** before an answer is given
- Every interaction is logged with an intent class and review status, giving a complete audit trail
- An evaluation set with adversarial and refusal test cases
- Read-only integration enforced at the protocol level

## Tech stack

`Copilot Studio` · `Copilot Studio Workflows` · `Power Automate` · `SharePoint / Microsoft Lists` · `Power Apps` · `Microsoft Fabric (Dataflow Gen2, Lakehouse, DirectLake)` · `Power BI` · `n8n` · `Model Context Protocol (MCP)` · `Claude API` · `Claude Code` · `JavaScript`

## Skills demonstrated

AI agent design · RAG grounding · Agentic workflow orchestration · Responsible AI and guardrails · MCP server development · Data engineering on Fabric · Power BI analytics · AI-assisted development

## Code composition

JavaScript (MCP tool code, triage logic) ~70% · n8n workflow JSON ~30% · plus Copilot Studio manifests (JSON) and draw.io diagrams
