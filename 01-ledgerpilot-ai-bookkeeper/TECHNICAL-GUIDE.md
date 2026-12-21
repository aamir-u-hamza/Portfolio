# LedgerPilot: Technical Guide

How the three workflows work, how to set them up, and why they're built this way.

## 1. Prerequisites

- n8n 1.x (self-hosted; see [project 05](../05-self-hosted-automation-platform/)), with Data Tables enabled
- QuickBooks Online company and an Intuit developer app (OAuth2)
- Telegram bot (from @BotFather) added to a group chat
- Anthropic API key
- Gmail account for the close pack (OAuth2)

## 2. Environment variables

Set these in the n8n container's environment. Workflows read them through `$env`.

| Variable | Used for |
|---|---|
| `QBO_COMPANY_ID` | Every QuickBooks API URL (`/v3/company/{id}/...`) |
| `ANTHROPIC_API_KEY` | `x-api-key` header on the Claude nodes |
| `TELEGRAM_BOT_TOKEN` | Telegram send / answer-callback calls |
| `TELEGRAM_CHAT_ID` | The review group. Placeholders in the JSON read `YOUR_TELEGRAM_CHAT_ID`; replace them or switch them to `{{$env.TELEGRAM_CHAT_ID}}` |

## 3. Import and wire up

1. **Workflows → Import from file** for each JSON in `workflows/`.
2. On every node showing a credential warning, select your **QuickBooks OAuth2**, **Telegram** and **Gmail** credentials (the exports carry `REPLACE_WITH_CREDENTIAL_ID`).
3. Create three Data Tables and select them on the `DT:` nodes:
   - `vendor_memory`: `vendor_key`, `vendor_name`, `entity`, `account_id`, `account_name`, `updated_by`, `updated_at`
   - `group_memory`: the same columns, written by group decisions
   - `health_scores`: `run_at`, `score`, `uncategorized`, `untagged`, `total_purchases`
4. Leave workflows **inactive** and run them once with the manual trigger against a test period.

## 4. WF3: monthly reconciliation (main path)

| Step | Node(s) | What happens |
|---|---|---|
| 1 | `Schedule: 1st of Month` → `Code: Set Prior Month Date Range` | Works out last month's start and end dates |
| 2 | `QBO: Fetch Expense Accounts` / `Fetch Uncategorized Transactions` / `Fetch Classes` | Three QBO queries run in parallel |
| 3 | `Code: Parse & Filter Transactions` → `Build Lookup Maps` | Normalises purchases and builds name→ID maps for accounts |
| 4 | `DT: Load Vendor Memory` → `Code: Rules & Vendor Memory Routing` | **Deterministic first:** regex rules for known split bills, then the learned vendor memory |
| 5 | `Code: Batch Transactions for Claude` → `Claude: Categorize & Classify` | Only unmatched items go to Claude, up to 50 per run (so the JSON reply isn't cut off by `max_tokens`). The prompt carries the exact list of valid QBO account names, and Claude must copy one verbatim |
| 6 | `Code: Parse Claude Categories` | Strict JSON parse; splits into **auto-post** / **split** / **needs review** (low confidence or `NEEDS_REVIEW`) |
| 7 | `Build QBO Update Payloads` → `Split Into Individual Updates` → `QBO: Update Transaction Class + Account` | Sparse updates using `SyncToken`; split bills become **two line items** with the entity stamped in `PrivateNote` |
| 8 | `Collect All Results` → `Telegram: Reconciliation Summary` | Counts of auto-posted, split and waiting items |
| 9 | `Emit One Review Item at a Time` → `Telegram: Ask for Classification` | Groups review items by vendor, max 25 prompts per run, inline buttons |

## 5. WF3b: Telegram callback handler

Triggered by a button tap (`Telegram: Classification Webhook`).

- **Callback format:** `HW::<id>`, `CompanyB::<id>`, `SP50::<id>`, `PERS::<id>`, `SKIP::<id>`, `INFO::<id>`, and `G…` versions for vendor groups. This keeps every payload under Telegram's 64-byte `callback_data` limit.
- **Individual item:** re-fetches the transaction by ID, builds the classification payload, posts to QBO, confirms in Telegram and **upserts the vendor memory**, so the next month is automatic.
- **Vendor group:** finds all matching candidates, asks Claude for the right expense account for the group, posts each one and writes the group memory.
- **Info / Skip:** shows the full transaction details, or acknowledges without posting.

## 6. WF4: Period close pack (3rd of the month)

Pulls up to four pages of purchases, then builds:

1. Spend by entity (read from the memo stamp, since QBO can't report on it)
2. Spend by entity and account
3. Owner draw total
4. Business-B-only total (for local tax returns)
5. Contractor payments (1099 prep)
6. Exceptions: no entity tag, conflicting tags, uncategorised account

It's sent as an HTML email with a CSV attachment, plus a Telegram summary.

## 7. Books Health Score (Mondays)

Scores the last 90 days of purchases on uncategorised and untagged spend, stores the result in a Data Table to show the trend, and reports the score with the next quarterly filing deadline to Telegram.

## 8. Design decisions

| Decision | Why |
|---|---|
| Rules → memory → LLM, in that order | Cheaper, faster and auditable; the LLM only handles new vendors |
| The LLM returns a confidence level, and low confidence goes to human review (known gap: low-confidence splits are still auto-posted) | A wrong posting costs more than a question |
| Re-fetch by ID in the callback | Stale data can't be posted, and the callback payload stays tiny |
| Entity stamped in the memo | Works without the QuickBooks Plus plan's Class Tracking |
| Exports committed to Git after every change | The workflow JSON is the source of truth, and the server can be rebuilt from it |

## 9. Testing checklist

- [ ] Run against a closed month in a QBO sandbox company first
- [ ] Confirm a split bill posts as two lines with the right percentages
- [ ] Tap every button type once and check the vendor memory row is written
- [ ] Feed the Claude node a malformed response and confirm the run fails loudly
