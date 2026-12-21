# 🤖 LedgerPilot: The AI Bookkeeper That Asks Before It Posts

**Month-end credit-card reconciliation that runs itself.** Rules and a learned vendor memory handle the routine transactions, Claude categorises the rest, and anything uncertain goes to a human as a one-tap Telegram button. It runs in production for two US businesses that share one QuickBooks Online company.

---

## The problem

Two companies share one QuickBooks Online account and four credit cards. Every month, hundreds of purchases arrive uncategorised and untagged. Each one needs an expense account and an entity (Company A, Company B, a fixed split, or personal). QuickBooks' Class Tracking needs a more expensive plan, so the entity has to be stamped into the memo field by hand. Doing that manually took hours, and it went wrong whenever a shared bill such as electricity or internet needed splitting.

## The solution

```
Schedule (1st of month)
   │
   ▼
QuickBooks API ── uncategorised purchases, chart of accounts, classes
   │
   ▼
① Deterministic rules ─────── known splits (electricity 50/50, internet 60/40, phone 70/30)
② Vendor memory (data table) ─ every past human decision, keyed by normalised vendor
③ Claude (Anthropic API) ───── batched categorisation with a confidence score, JSON output
   │
   ├── high confidence ──▶ post to QuickBooks (split bills become two line items)
   │
   └── low / unclear ────▶ Telegram: one prompt per vendor group, inline buttons
                              │  tap
                              ▼
                     WF3b callback ─▶ re-fetch the transaction by ID ─▶ post ─▶ remember the vendor
```

**AI for language, code for determinism.** Split ratios and repeat vendors never reach the LLM, so they can't be hallucinated. Claude only sees the genuinely new items, and every human answer teaches the vendor memory, so the review queue shrinks each month.

## Workflows in this folder

| File | What it does | Nodes |
|---|---|---|
| [`wf3-monthly-reconciliation.json`](workflows/wf3-monthly-reconciliation.json) | WF3 + WF3b: categorise, post, Telegram review and callback handler | 64 |
| [`wf4-period-close-pack.json`](workflows/wf4-period-close-pack.json) | Month-end close pack: entity split, owner draw, 1099 contractor prep, exceptions; emailed as HTML + CSV | 11 |
| [`books-health-score.json`](workflows/books-health-score.json) | Weekly 0–100 score for uncategorised and untagged spend over 90 days, with trend history | 7 |

📘 **[Technical guide](TECHNICAL-GUIDE.md)** covers the node-by-node flow, setup, environment variables and design decisions.

## Engineering highlights

- **Human-in-the-loop by design.** Low-confidence items wait for a person instead of being auto-posted. (Known issue on the backlog: a low-confidence *split* is still posted as two lines and also sent for review.)
- **Telegram's 64-byte limit respected.** Button `callback_data` carries only `PREFIX::id`, and the handler re-fetches the full transaction from QuickBooks.
- **Grouped prompts.** Twelve charges from the same vendor become one question, not twelve, and prompts are batched to stay under Telegram's rate limit.
- **Fail loudly.** Unparseable LLM output throws with the first 200 characters of the response, so nothing gets posted silently.
- **No secrets in the workflow.** API keys and IDs come from environment variables and the n8n credential store.
- **Webhook paths removed from this export.** Webhook and MCP trigger paths read `REPLACE_WITH_RANDOM_PATH`. When importing, use a long random path and add header authentication.

## Tech stack

`n8n` · `Anthropic Claude API` · `QuickBooks Online API` · `OAuth2` · `Telegram Bot API` · `Gmail API` · `JavaScript` · `n8n Data Tables` · `Docker` (hosted on the [self-hosted platform](../05-self-hosted-automation-platform/))

## Skills demonstrated

AI agent design · Prompt engineering with structured JSON output · Human-in-the-loop review · REST API integration · Workflow automation · Financial process automation · Error handling

## Code composition

n8n workflow JSON ~65% · JavaScript (Code nodes) ~35%
