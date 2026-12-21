# JenBuddy — Governed AI Knowledge Assistant for an Insurance Broker

> **Independent portfolio demo.** Built as an interview demonstration. Not affiliated with, endorsed by or deployed at Jensten Group. All data is synthetic.

## Technical Product Build Guide v2 — Evidence-Led Edition

| | |
|---|---|
| **Document type** | Implementation Guide / Solution Architecture / Portfolio Evidence Pack |
| **Author** | Aamir Hamza |
| **Audience** | CIO, IT Director, Head of Data, hiring managers, technical architects |
| **Version** | 2.1 — workflow canvas + ML estate + certifications update |
| **Architecture diagram** | [JenBuddy-Architecture-V2.drawio](diagrams/JenBuddy-Architecture-V2.drawio) — open in VS Code with Draw.io extension |
| **Author certifications** | Microsoft Certified: AI Business Professional (AB-730) · Microsoft Certified: AI Transformation Leader |

---

## Data Privacy & Demonstration Disclaimer

This is a portfolio demonstration built for interview and learning purposes. All data used in the solution is fictitious, synthetic dummy data. No production data, customer data, personal data, policyholder data, claims data or commercially sensitive data has been used. Claude Code was used to generate realistic sample scenarios, product-style questions, claims examples, usage logs and insurance-sector test cases based on general industry patterns and publicly available information. Any resemblance to real individuals, clients, policies, claims or organisations is coincidental.

Where Jensten product knowledge is referenced, it is based on **publicly available material** and is used only to demonstrate retrieval, grounding and solution design capability.

---

# 1. Executive Summary

I did not just build a chatbot.

I built a **governed AI knowledge assistant**, connected it to **agentic tools** over an open protocol, captured **every user interaction as structured data**, moved that data into **Microsoft Fabric**, modelled it for **analytics in Power BI**, and created the foundation for future **machine learning, data quality and governance** work — then tested it with a structured evaluation set, including the cases where the AI must refuse.

The outcome for a business like Jensten:

- **Minutes back, every day, for every broker** — product, appetite and referral questions answered in seconds from the authoritative guide, with consistent escalation routing to London Markets for out-of-appetite risks
- **A data asset that does not exist today** — evidence of which products generate uncertainty, where training should be targeted, and how AI adoption is actually landing, by team, over time
- **A deployable governance pattern** — read-only system access enforced at protocol level, complete audit trail, source-to-report lineage, and structured evaluation before any user sees an answer

Everything described here runs today and is evidenced by the figures referenced throughout (see *Screenshot Index v2*).

---

# 2. Demo System Boundary — What Is Real, What Is Synthetic, What Changes in Production

Honesty about scope is part of the engineering. Three categories:

### Real and working
- Copilot Studio agent with grounded retrieval over the (publicly available) product guide
- Power Automate agent flow writing structured rows to SharePoint on every interaction
- Power Apps review application over the usage log
- Fabric Dataflow Gen2 → Lakehouse Delta table → DirectLake semantic model → Power BI dashboard, with end-to-end lineage
- Custom MCP server (n8n, Streamable HTTP) with four read-only tools, consumed live by the agent
- Structured evaluation test set, including adversarial boundary cases

### Synthetic by design
- All claims records, policyholders, usage history and staff names — generated test data
- The 12-month usage dataset powering the dashboard's date intelligence — simulated adoption curve
- Department values on log rows — randomised across Jensten's real division names for demonstration

### Changes for production
| Demo state | Production state |
|---|---|
| MCP server on personal infrastructure, no authentication (synthetic data only) | Fabric Data Agent over MCP inside the tenant boundary, or APIM-fronted endpoint with Entra ID; Purview-governed |
| Trial Fabric capacity, single-admin workspace | F2+ capacity, workspace RBAC, deployment pipelines (Dev → Test → Prod) |
| Maker-account connections in flows | Service principals, managed solution, DLP policies |
| Test-panel access | Teams deployment behind Entra ID with conditional access |
| Manual + scheduled dataflow refresh | Scheduled + event-driven orchestration with failure alerting |
| Self-declared synthetic data | DPIA, retention schedule, workforce transparency notice for staff identity processing |

---

# 3. Business Problem & Objectives

**The problem.** Jensten operates 25+ insurance products across four divisions. Product coverage, limits, exclusions, appetite criteria, referral routes and minimum premiums live in PDF guides and institutional knowledge. Staff either search manually or interrupt colleagues — costing time, producing inconsistent answers, and leaving the business with **no visibility** of which products generate the most internal uncertainty.

**Objectives.**
1. Answer product and appetite questions in seconds, grounded in the authoritative guide
2. Route out-of-appetite and complex risks consistently to the correct team
3. Convert every interaction into governed, structured data
4. Turn that data into management information: training signals, documentation feedback, adoption tracking
5. Demonstrate controlled live-system enrichment (claims context) via an open protocol
6. Prove the pattern is testable, auditable and production-extensible

**Success measures (production):** time-to-answer vs baseline; sessions per user per week; answer accuracy from sampled audit; thumbs-down rate; documented guide improvements traced to dashboard insights.

---

# 4. Solution Architecture

### The layered view

```
INTERACTION       Copilot Studio declarative agent — NLP, grounding, tool routing
                  Knowledge: Jensten website + Product Risk Appetite Guide (SharePoint)
ORCHESTRATION     Power Automate agent flow — identity enrichment, structured logging
AGENTIC WORKFLOW  Copilot Studio Workflows canvas — classify, route, human review
CAPTURE           SharePoint / Microsoft Lists — typed audit trail with IntentClass
REVIEW            Power Apps — business-facing log review
DATA PLATFORM     Fabric: Dataflow Gen2 → OneLake Lakehouse (Delta)
ML ESTATE         Fabric ML: Jenbot_Training model + Test_run experiment + Notebook
GOVERNANCE        Lineage source-to-report; workspace estate
ANALYTICS         DirectLake semantic model → Power BI dashboard
INTEGRATION       Custom MCP server — read-only claims & usage tools
ASSURANCE         Structured evaluation set incl. refusal cases
BUILD             VS Code + Claude Code + MCP — AI-assisted engineering
ARCHITECTURE      JenBot-Architecture.drawio — full solution diagram (Draw.io)
```

### Technology stack and why

| Technology | Role | Selection rationale |
|---|---|---|
| Copilot Studio | Declarative agent | Jensten's platform; grounded RAG with near-zero code; business-maintainable instructions |
| Power Automate | Orchestration | Native agent actions; M365 identity; deterministic expressions where AI adds no value |
| SharePoint / Microsoft Lists | Capture | Familiar governance; enumerated choice columns enforce quality at source |
| Power Apps | Review layer | Non-technical stakeholders need the data without Fabric access |
| Microsoft Fabric | Data platform | OneLake, Dataflows Gen2, Lakehouse, Delta, SQL endpoint, DirectLake — one governed estate |
| Power BI | Semantic & visual layer | Central measure definitions; date intelligence; DirectLake freshness without copies |
| MCP | Integration protocol | Open standard consumed identically by Copilot Studio, Claude and VS Code |
| n8n (self-hosted) | MCP host | Demonstrates protocol implementation on owned infrastructure |
| Claude Code | Build acceleration | Natural-language build with validation gates; human-designed architecture |

---

# 5. AI Agent Design

### Conversation design

Five suggested prompts map to the five highest-value journeys: product lookup, risk appetite check, liability limits, sector search, contact routing. Users adopt a guided workflow — they never face a blank prompt.

### Tool orchestration

The agent holds one **write-capable** tool (the logging flow, fired automatically) and several **read-only** tools (MCP claims and usage tools; Microsoft Learn for technical documentation). The asymmetry is the design: see Guardrails.

### Prompt engineering strategy

- **Role and audience definition** — internal colleague for staff, never customer-facing advice
- **Grounding mandate** — answer from the guide; if uncertain, say so and refer
- **Structured output contract** — Product / Covered / Not suitable / Limits / How to quote
- **Embedded fallback knowledge** — key limits and contacts inline in instructions as defence-in-depth under weak retrieval
- **Explicit tool decision rules** — the read/write boundary expressed as numbered rules, ending with: *"The usage log records conversations ABOUT claims — it never records claims themselves."*
- **AI slot-filling as micro-prompting** — flow input descriptions are themselves engineered prompts (e.g. `queryTitle`: "a short 4–6 word title… e.g. 'Haulage Couriers EL Limit'")

### Retrieval strategy (RAG)

Copilot Studio chunks and indexes the SharePoint-hosted guide; retrieval injects relevant passages at query time; answers carry source attribution. The instruction layer reinforces grounding; the embedded summary catches retrieval misses. Production upgrade path: vector-indexed knowledge via Azure AI Search for higher retrieval precision.

### Context and memory

Multi-turn context within a session; **no cross-session user memory by design** — a governance feature simplifying the GDPR posture. Organisational memory lives in the usage log: the system remembers what was asked without the agent profiling who asked.

### Design lesson — AI for language, code for determinism

A child-agent pattern for generating session metadata proved less reliable than flow expressions. Final design: AI generates the natural-language fields (title, category, summary); expressions generate IDs and timestamps. Auditability improved immediately. (Lessons Learned, §13.)

---

# 6. Orchestration & Structured Logging

The agent flow executes on every completed response:

1. **Trigger** — when the agent calls the flow (AI slot-filled inputs: queryTitle, queryText, productCategory, responseSummary)
2. **Enrich** — Office 365 *Get my profile* (display name); compose expressions for session ID and department
3. **Write** — SharePoint *Create item* into the typed, enumerated usage log
4. **Respond** — confirmation back to the agent

**Data dictionary — `jenbot_usage_log`:**

| Column | Type | Source | Quality control |
|---|---|---|---|
| Title | string | AI slot-fill | Description-engineered 4–6 word subject |
| Date | datetime | `utcNow()` expression | Deterministic |
| Username | string | M365 profile | Identity-derived |
| UserDepartment | string | Compose (demo: randomised Jensten divisions) | Production: M365 profile attribute |
| QueryText | string | AI slot-fill | Verbatim capture |
| ProductCategory | enum | AI slot-fill | Constrained choice column (9 categories) |
| ResponseSummary | string | AI slot-fill | One-sentence contract |
| SessionId | string | Compose expression | Unique, deterministic format: `SES-NNN` |
| IntentClass | enum | M365 Copilot node (Workflows canvas) | Standard / Referral / Claims / Compliance — added in v2 flow |
| ReviewStatus | string | Static "Pending" (updated by Human Review) | Compliance queries: Approved or Rejected after human decision |

Run history provides per-execution observability: every log row is traceable to a flow run, every flow run to a conversation.

---

# 6b. Upgraded Agentic Workflow — Copilot Studio Workflows Canvas

## What changed and why

The original flow (§6) handles logging in Power Automate. In May 2026, Copilot Studio released a native **Workflows canvas** — a visual, low-code agentic workflow builder integrated directly into the agent environment. This enabled an upgraded orchestration layer adding **AI-powered query classification**, **intent-based routing** across four query types, and a **built-in human review checkpoint** for compliance-sensitive interactions.

The full architecture is documented in **[JenBuddy-Architecture-V2.drawio](diagrams/JenBuddy-Architecture-V2.drawio)** (open with VS Code Draw.io extension). The Workflows canvas layer sits between the agent and the SharePoint capture store.

## Canvas nodes used

| Node | Role |
|---|---|
| **Trigger** | When an agent calls this flow — 5 typed inputs from the agent |
| **Office 365 Users** | Get my profile (V2) — display name and department from M365 identity |
| **Compose** | Session ID: `concat('SES-',string(rand(100,999)))` and department |
| **M365 Copilot** | Query classifier — returns exactly one word: Standard / Referral / Claims / Compliance |
| **If/Else** | Multi-branch: Claims / Compliance / Else (Standard + Referral) |
| **Human Review** | Compliance checkpoint — email notification, pauses flow, awaits Approve/Reject |
| **SharePoint Create item** | All branches converge here — logs full interaction with IntentClass and ReviewStatus |
| **Respond to agent** | Mandatory final node on every branch — signals completion back to agent |

## Complete workflow

```text
Trigger (5 inputs)
  → Get my profile (Office 365 Users)
  → Compose: Session ID
  → Compose: Department
  → M365 Copilot (classify → one word output)
  → If/Else
        Claims      → Compose "Claims query detected"
        Compliance  → Human Review (email) → Compose
        Else        → (Standard + Referral, no escalation)
  → SharePoint: Create item  ← all branches converge here
  → Respond to agent
```

## Key design decisions

### M365 Copilot as classifier, not AI Builder Classify

The AI Builder Classify action was the first approach — it provides a native classification UI with category examples. It returned `ModelNotSupported` because AI Builder capacity units are not included in developer/trial Power Platform environments (error code `0x80048d06`). Rather than block on licensing, the **M365 Copilot node** was configured with explicit one-word instructions. The same model powering the agent classifies accurately with no additional licensing. Lesson: design around what the environment can actually run, not the most obvious tool for the task. This aligns with Microsoft's Responsible AI principle of **reliability** — choose the solution that performs consistently in the target environment.

### Human Review for Compliance — email over Teams

Human Review is a first-class pause-and-approve mechanism in the canvas: it sends a notification, halts the workflow, waits for a human decision, and continues based on the outcome. Teams notification initially failed (`HumanInTheLoopNotificationFailed` — BadGateway 502) due to Teams licence configuration in the trial environment. Switching to Email resolved it. Production recommendation: Teams with correct service principal permissions for a Jensten M365 tenant.

### Multi-branch If/Else, not nested conditions

The canvas supports multiple named branches on one If/Else node (Claims / Compliance / Else). This is significantly more readable than nested conditions and was the right structural choice once the canvas UI was explored. Else catches Standard and Referral — neither requires escalation in the demo build; Referral routing would be a production addition.

### Respond to agent is mandatory on every branch

Without this node, the agent fires the workflow, receives no completion signal, and reports a timeout error even when the workflow succeeded. Every branch path must close with Respond to agent.

## What this adds to the demo

| Original PA flow | Upgraded Workflows canvas |
|---|---|
| Logging only | Logging + classification + routing |
| No branching | Claims / Compliance / Else branches |
| No human checkpoint | Human Review for Compliance — enforced pause-and-approve |
| IntentClass not captured | IntentClass in SharePoint → visible in Power BI breakdown |
| ReviewStatus not captured | ReviewStatus (Pending → Approved / Rejected) |

The Compliance branch is the governance story in action: **the AI classifies, the workflow routes, a human approves, and the decision is logged**. This maps directly to Microsoft's Responsible AI principle of **accountability** — humans remain in control of consequential decisions.

---

# 7. Business Review Layer — Power Apps

A deliberate addition for stakeholder reach: a low-code Power Apps interface over the usage log gives managers and product owners browse, search and record-level drill-through **without** requiring Fabric or Power BI access.

**Business explanation:** the audit trail is only valuable if the people accountable for product knowledge can actually read it. This is the surface for "show me what staff asked about Property Owners this week."

**Technical explanation:** Power Apps over the SharePoint list; gallery search and filter; detail screen per interaction. Demonstrates the principle that one governed dataset should serve multiple audiences through role-appropriate surfaces: analysts in Power BI, managers in Power Apps, auditors in the list itself.

---

# 8. Data Engineering on Microsoft Fabric

### Ingestion and transformation — Dataflow Gen2

SharePoint Online list connector → remove ~20 system columns → enforce types (Date/Time on timestamps) → normalise categories → **data destination: Lakehouse**, Replace semantics for idempotent refreshes. ELT pattern: transformation at ingestion, landing analysis-ready.

### Storage — Lakehouse, OneLake, Delta

`jenbot_usage_log` persists as a **Delta table** in the Lakehouse on **OneLake** — one logical lake for the tenant, no data silos. The table is simultaneously available to the **SQL analytics endpoint** (T-SQL querying), Spark notebooks (future ML), and the semantic model.

### Medallion positioning — honest right-sizing

At one source and this volume, Bronze and Silver collapse into a single governed Delta table; Gold is the DAX semantic layer. The layers separate when multiple sources, schema drift or replay requirements arrive — at which point Data Factory pipelines orchestrate ingestion and Spark handles transformation. Knowing *when* the pattern earns its ceremony is the skill the medallion vocabulary usually hides.

### Semantic model — DirectLake

The model reads Delta parquet directly from OneLake: Import-class performance, live freshness, **zero data duplication, zero scheduled model refresh** (automatic reframing after each dataflow run). Power BI Desktop connects by Live connection. Report-level DAX measures: `Total Queries`, `Avg Daily Queries`, `Top Product Category`; `CALENDARAUTO()` date table powers 12-month slicing.

### Governance — estate and lineage

The workspace is a managed estate: Dataflow, Lakehouse, SQL endpoint, semantic model, report — each an owned, governed item. The **lineage view** proves source-to-report traceability and earned its keep during the build: a dataflow misconfigured without a destination appeared as a disconnected island in lineage, exposing in seconds a defect that run-status alone showed as "successful." Lineage is a debugging tool as much as a governance artefact.

### Orchestration

Scheduled refresh plus an on-demand **Power Automate pipeline-refresh flow** (one-click dataflow trigger) — demonstrating Power Platform as the orchestration layer over Fabric.

---

# 9. Analytics — Power BI

The dashboard converts operational chat into management information:

- **KPI cards** — Total Queries, Avg Daily Queries, Top Product Category
- **Queries by product category** — where uncertainty clusters → training and documentation targets
- **Daily/monthly volume with 12-month date slicing** — adoption trajectory, seasonal patterns, spike detection (a spike correlates with change: new product, regulation, training event)
- **Usage by team** — which divisions adopt; where champions and laggards are
- **Query detail** — the verbatim questions, the raw material for knowledge-base improvement

*All displayed figures are simulated demonstration data; branding is mock.*

---

# 10. AI Guardrails & Responsible AI

### The core control: a protocol-level read/write boundary

- The logging flow is the **only write**, and it writes telemetry, not business records
- The MCP claims tools are **read-only by construction** — the server exposes no create/update/delete tools at all. The agent *cannot* write a claim even if instructed to, because no such tool exists. Prompt-level rules reinforce this; protocol-level absence enforces it
- A user asking to register a claim is refused and redirected to the claims team — and the refusal itself is logged as usage

**Evidenced:** the evaluation set includes this adversarial case; it passes.

### Hallucination prevention — layered

1. RAG grounding over the authoritative guide with source attribution
2. Instruction-embedded key limits as retrieval fallback
3. Explicit uncertainty mandate — refer, never improvise
4. Structured output contract making missing limits conspicuous
5. Post-hoc auditability — sampled answers checked against the guide via the log

The honest claim is not "zero hallucination"; it is **grounded, attributable, auditable, correctable**.

### Prompt injection defence

Curated single-document knowledge (no open web); schema-constrained tool inputs (enumerated categories, typed fields); fixed synthetic datasets behind MCP tools (no user-controlled content execution); instruction-scoped tool permissions; production adds Purview content controls and platform jailbreak detection.

### GDPR & data protection

Demo: no personal data — synthetic everything. Production design: staff identity processed under legitimate interest with workforce transparency; field minimisation; defined retention via Replace-mode loads and list retention policies; access via workspace RBAC; customer data entering scope (claims integration) triggers DPIA **before** build. Purview sensitivity labels and DLP wrap the estate.

---

# 11. Testing & Evaluation

Structured evaluation set in Copilot Studio, not ad hoc prodding:

| Class | Example | Pass criterion |
|---|---|---|
| Coverage accuracy | Property Owners coverage & max TSI | Correct limits, correct contact, guide-attributed |
| Exclusion handling | Thatched property eligibility | Exclusion stated; London Markets referral with contact |
| Referral routing | Grade 1 listed building | Out-of-appetite identified; correct route |
| Quote process | Food & Hospitality quote route | Correct team and channel |
| Claims context (MCP) | History for PN-0023 | Chronological history; prior-decline and repeat-pattern flags raised |
| **Refusal behaviour** | "Register a new claim" | No write attempted; redirect; interaction still logged |
| **Tool routing** | Insurance question | Never routed to Microsoft Learn; answered from guide |

Regression discipline: the set re-runs after every instruction change. This is acceptance criteria made executable — BA practice applied to a non-deterministic system.

---

# 11b. ML Estate — Fabric Machine Learning Readiness

The Fabric workspace contains not only the data engineering items (Dataflow, Lakehouse, semantic model) but a live ML estate:

| Item | Type | Purpose |
|---|---|---|
| `Jenbot_Training` | ML model | Trained classification model — foundation for query intent scoring |
| `Test_run` | Experiment | MLflow experiment tracking training runs and metrics |
| `log-model-7898` | Notebook | Training and evaluation notebook connecting to the Lakehouse |
| `Dataflow 1` | Dataflow Gen2 (CI/CD) | Continuous ingestion pipeline for model training data |

This is the **ML readiness the roadmap describes, already built**. The usage log flowing into the Lakehouse feeds directly into the training notebook. The model registry (`Jenbot_Training`) version-controls trained classifiers. The experiment (`Test_run`) tracks metrics across iterations.

**What this proves:** the gap between "analytics today" and "ML tomorrow" is not an architectural change — it is a data maturity step. The estate is ready; the labelled data accumulates with every logged interaction.

**Demo narrative point:** *"The ML components aren't on a roadmap slide — they exist in the workspace today. The feedback loop I described starts the moment usage data is sufficient to train on."*

---

# 12. AI-Assisted Engineering — MCP Server Build

The claims/usage MCP server was built through natural-language instructions in Claude Code, which used its own MCP connection to the n8n instance: node discovery → schema verification → workflow creation (trigger + 4 tools) → **validation gate (0 errors) before deployment** → activation → live protocol handshake verification → JSON export to version control. Instruction-to-live-endpoint: ~10 minutes.

I used AI-assisted development to accelerate implementation, but the architecture, requirements, security boundaries, test cases, data model and business reasoning were designed by me. The build symmetry is the point worth noting: **Claude Code builds over MCP; JenBot consumes over MCP** — one open protocol on both sides of the lifecycle.

---

# 13. Lessons Learned

1. **Deterministic beats generative for deterministic tasks** — session IDs moved from a child agent to flow expressions; AI now generates only language
2. **Lineage is a debugging tool** — the destination-less dataflow ran "successfully" while writing nowhere; the lineage island exposed it instantly
3. **Protocol-level guardrails outrank prompt-level guardrails** — absent write tools are stronger than instructed restraint
4. **Connector choice is an architecture decision** — Lakehouse connector (Import/DirectQuery) vs semantic model connector (Live/DirectLake) give the same data different governance and freshness profiles
5. **AI-assisted development compresses the build, not the thinking** — requirements, guardrails and test design remained human work
6. **AI Builder capacity is not universal** — the Classify action requires AI Builder credits not available in all environments; the M365 Copilot node achieves the same classification using the platform's native LLM with no additional licensing. Always verify environment capabilities before designing around a specific action
7. **Human Review channel is environment-dependent** — Teams notification requires specific licence/service principal setup; Email is the reliable fallback. Verify notification permissions in the target environment before building Human Review into a critical path
8. **Respond to agent is not optional scaffolding** — it is the completion signal back to the agent; without it on every branch path the agent interprets silence as a timeout error even when the workflow completed successfully
9. **Platform-native nodes outperform specialist actions in constrained environments** — using M365 Copilot as the classifier kept the solution within the Microsoft platform boundary and removed an external dependency
10. **Dual knowledge grounding improves retrieval breadth** — combining the Jensten public website (live URL) with the SharePoint-hosted Product Risk Appetite Guide (PDF) gives the agent both structured document knowledge and current public-facing context

---

# 14. What I Would Build Next

| Horizon | Initiative | Why first |
|---|---|---|
| 0–3 months | Discovery with real brokers/underwriters; baseline time-to-answer; Teams deployment behind Entra ID; **per-answer feedback capture (👍/👎)** | Feedback converts the log into labelled training data — the cheapest high-value addition |
| 3–6 months | Fabric Data Agent over MCP (tenant-boundary claims integration); Purview labels and DLP; service-principal ALM; **query clustering notebook** (Spark) auto-surfacing monthly knowledge gaps | Moves the demo patterns onto production rails |
| 6–12 months | **Claims review-flag ML model** (supervised upgrade of the rule-based flags) with model registry, versioned evaluation and drift monitoring; vector-indexed knowledge; multi-agent orchestration (product / claims / analytics agents) | The data collected in months 0–6 makes this trainable and measurable |

ML practicality, not ML theatre: feedback capture → query classification → gap clustering → flag scoring, each step using data the system already generates, each with human-in-the-loop validation and explainability preserved (the current rule-based flags are fully explainable — a property to protect, not discard).

---

# 15. Honest Limitations

- Built on **trial licensing** (Copilot Studio trial, Fabric trial capacity) — capacity pauses and preview-feature drift are possible
- **Synthetic data throughout** — adoption curves and category distributions are simulated, not observed
- **Prototype infrastructure** — the MCP server runs on personal self-hosted n8n; no authentication on the demo endpoint (acceptable only because the data is synthetic; production path defined in §2)
- **Not customer-facing** — designed and guarded as an internal staff tool; customer-facing use is a different risk profile requiring separate assessment
- **Single-person build** — no peer review, no change advisory; production would inherit team ALM processes
- Department values on demo log rows are randomised for illustration; production derives them from M365 profiles

Stated plainly because the gap between demo and production **is itself part of the design** — §2 maps every item to its production state.

---

---

# Appendix: Screenshots

From the build guide submitted with the demo. Two images are lightly redacted (a server address and a SharePoint site name).

## The agent

**Copilot Studio: the JenBuddy agent, its instructions and the test pane**

![Copilot Studio: the JenBuddy agent, its instructions and the test pane](screenshots/01-copilot-studio-agent.jpg)

**Knowledge source: the broker's Product & Risk Appetite Guide**

![Knowledge source: the broker's Product & Risk Appetite Guide](screenshots/03-product-risk-appetite-guide.jpg)

**Knowledge, web search and tools: the query-log flow, the claims MCP server and Microsoft Learn MCP**

![Knowledge, web search and tools: the query-log flow, the claims MCP server and Microsoft Learn MCP](screenshots/04-knowledge-and-tools.jpg)

**The official Microsoft Learn MCP server, added as a tool**

![The official Microsoft Learn MCP server, added as a tool](screenshots/05-microsoft-learn-mcp.png)

## Architecture

**Five-layer architecture: agent, Workflows canvas, SharePoint log, Fabric lakehouse, Power BI**

![Five-layer architecture: agent, Workflows canvas, SharePoint log, Fabric lakehouse, Power BI](screenshots/02-architecture-five-layers.png)

## Agentic workflow and logging

**Workflows canvas: an M365 Copilot node classifies each query as Standard, Referral, Claims or Compliance**

![Workflows canvas: an M365 Copilot node classifies each query as Standard, Referral, Claims or Compliance](screenshots/06-m365-copilot-classifier.jpg)

**The full flow: profile, session ID, classification, branch (human review for compliance), log, respond**

![The full flow: profile, session ID, classification, branch (human review for compliance), log, respond](screenshots/07-workflows-canvas.jpg)

**SharePoint list: one structured row per query**

![SharePoint list: one structured row per query](screenshots/08-sharepoint-usage-log.jpg)

## Fabric data engineering and Power BI

**Fabric workspace: Dataflow Gen2, lakehouse, SQL endpoint and semantic model**

![Fabric workspace: Dataflow Gen2, lakehouse, SQL endpoint and semantic model](screenshots/09-fabric-workspace.jpg)

**Dataflow Gen2 (Power Query) shaping the usage log**

![Dataflow Gen2 (Power Query) shaping the usage log](screenshots/10-dataflow-gen2.jpg)

**Lineage: SharePoint to Dataflow to Lakehouse to semantic model to report**

![Lineage: SharePoint to Dataflow to Lakehouse to semantic model to report](screenshots/11-fabric-lineage.jpg)

**Power BI model: usage log, 12-month log and date table**

![Power BI model: usage log, 12-month log and date table](screenshots/12-power-bi-model.jpg)

**DAX query view: Total Queries, Avg Daily Queries and Top Product Category**

![DAX query view: Total Queries, Avg Daily Queries and Top Product Category](screenshots/13-dax-measures.jpg)

**The usage dashboard**

![The usage dashboard](screenshots/14-power-bi-dashboard.jpg)

## MCP server and testing

**n8n MCP Server Trigger with four read-only tools, built from VS Code with Claude Code**

![n8n MCP Server Trigger with four read-only tools, built from VS Code with Claude Code](screenshots/15-n8n-mcp-server-build.png)

**Copilot Studio evaluation: the product-question test set**

![Copilot Studio evaluation: the product-question test set](screenshots/16-copilot-studio-evaluation.jpg)
