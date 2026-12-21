# Aamir Hamza · AI Automation → DevOps Portfolio

I automate the work nobody wants to do and build AI agents that actually get used. Every automation I've built needed somewhere reliable to run, and that led me to DevOps. **Automation is my background. Infrastructure is my next build.**

[![CI](https://github.com/aamir-u-hamza/Portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/aamir-u-hamza/Portfolio/actions/workflows/ci.yml)

## 🚀 Try the live apps

<p>
  <a href="https://aamir-u-hamza.github.io/Portfolio/02-atlas-fundraising-crm/demo/"><img alt="Open Atlas CRM live demo" src="https://img.shields.io/badge/%F0%9F%97%BA%EF%B8%8F%20Atlas%20CRM-Open%20live%20demo-2563eb?style=for-the-badge"></a>
  &nbsp;
  <a href="https://aamir-u-hamza.github.io/Portfolio/03-sakinah-private-recovery-app/app/"><img alt="Open Sakinah live demo" src="https://img.shields.io/badge/%F0%9F%94%92%20Sakinah%20App-Open%20live%20demo-059669?style=for-the-badge"></a>
</p>

**Atlas CRM**: 4,349 UK organisations on an interactive map with filters, no sign-in needed. **Sakinah**: set any PIN and explore. It works fully offline and nothing leaves your device.

---

## Projects

| # | Project | What it is | Stack | Links |
|---|---|---|---|---|
| 01 | [🤖 **LedgerPilot**: the AI bookkeeper that asks before it posts](01-ledgerpilot-ai-bookkeeper/) | Month-end reconciliation: rules → vendor memory → Claude → one-tap Telegram review | n8n · Claude API · QuickBooks API · Telegram | [Guide](01-ledgerpilot-ai-bookkeeper/TECHNICAL-GUIDE.md) |
| 02 | [🗺️ **Atlas CRM**: 4,349 UK organisations turned into a fundraising pipeline](02-atlas-fundraising-crm/) | Single-page fundraising CRM with map, pipeline, Gift Aid, consent and letters | JavaScript · Python · Leaflet · Playwright | [Live demo](https://aamir-u-hamza.github.io/Portfolio/02-atlas-fundraising-crm/demo/) · [Guide](02-atlas-fundraising-crm/MAINTENANCE.md) |
| 03 | [🔒 **Sakinah**: a private support app that never phones home](03-sakinah-private-recovery-app/) | Offline, encrypted, zero-network companion app for a charity programme | JavaScript · Web Crypto · CSP | [Live demo](https://aamir-u-hamza.github.io/Portfolio/03-sakinah-private-recovery-app/app/) · [Threat model](03-sakinah-private-recovery-app/docs/02-privacy-and-threat-model.md) |
| 04 | [🛡️ **JenBuddy**: a governed AI assistant for insurance brokers](04-jenbuddy-governed-ai-assistant/) | Copilot Studio agent + human review + Fabric analytics + custom MCP server | Copilot Studio · Fabric · Power BI · MCP · n8n | [Guide](04-jenbuddy-governed-ai-assistant/TECHNICAL-GUIDE.md) |
| 05 | [🏗️ **Own the Stack**: self-hosted automation platform](05-self-hosted-automation-platform/) | Production n8n on Docker + Traefik + Let's Encrypt; CI/CD to Trigger.dev | Linux · Docker · Traefik · GitHub Actions | [Runbook](05-self-hosted-automation-platform/RUNBOOK.md) |
| 06 | [🔁 **Donor Sync Engine**: Raiser's Edge × Mailchimp](06-raisers-edge-mailchimp-sync/) | *Case study*: GDPR-safe two-way donor sync with quota budgets and TestMode | Power Automate · SKY API · Mailchimp API | Write-up |
| 07 | [📊 **Fundraising Command Centre**: Power BI](07-fundraising-power-bi/) | *Case study*: automated CRM → Power BI reporting, 60% less manual work | Power BI · DAX · Power Query | Write-up |

## Currently building (DevOps)

🚀 CI/CD with GitHub Actions · Infrastructure as Code with Terraform & Ansible · Kubernetes (k3s, Helm) · Azure (AZ-104) · Monitoring with Prometheus & Grafana

This repo runs its own [CI pipeline](.github/workflows/ci.yml) on every push: JSON validation, JavaScript and Python syntax checks, n8n Code-node checks, Docker Compose validation and a secret scan.

## How this repo is kept safe

- Real credentials, chat IDs, emails, tenant URLs and personal data are removed or replaced with placeholders (`REPLACE_WITH_*`, `example.com`, `contoso.com`)
- Client and employer work containing real data is published as a **case study only**
- [gitleaks](https://github.com/gitleaks/gitleaks) secret scanning runs on every push

## Skills

`AI agents` · `Claude API` · `MCP` · `Copilot Studio` · `n8n` · `Power Automate` · `Microsoft Fabric` · `Power BI` · `JavaScript` · `TypeScript` · `Python` · `SQL` · `Linux` · `Docker` · `Traefik` · `GitHub Actions` · `REST APIs` · `OAuth2` · `Responsible AI` · `UK GDPR`

## Connect

[LinkedIn](https://www.linkedin.com/in/aamir-hamza-373572b0)
