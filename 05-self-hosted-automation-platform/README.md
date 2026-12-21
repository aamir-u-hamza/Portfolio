# 🏗️ Own the Stack: Self-Hosted Automation Platform

**The production platform that runs every n8n workflow in this portfolio:** a Linux VPS running Docker, with Traefik as the reverse proxy and automatic Let's Encrypt TLS. TypeScript background jobs deploy to Trigger.dev through a GitHub Actions pipeline.

Instead of paying per-task for a hosted automation tool, I run my own: one VPS, two containers, HTTPS by default, and the AI agents in projects 01 and 04 running on top.

---

## Architecture

```
                Internet
                   │  :80 / :443
           ┌───────▼────────┐
           │    Traefik     │  HTTP → HTTPS redirect, HSTS, security headers
           │  (Let's Encrypt│  TLS certificates issued and renewed automatically
           │   TLS-ALPN)    │
           └───────┬────────┘
                   │  Docker network (labels-based routing)
           ┌───────▼────────┐
           │      n8n       │  Bound to 127.0.0.1:5678, never exposed directly
           │  (task runners)│  Secrets injected from .env, read in workflows via $env
           └───────┬────────┘
                   │
     QuickBooks · Telegram · Anthropic Claude · Gmail · MCP clients

   Developer laptop ──git push──▶ GitHub Actions ──deploy──▶ Trigger.dev (TypeScript tasks)
   Claude Code ──MCP──▶ n8n API (build, validate, export workflows as code)
```

## What's in this folder

| Path | What it is |
|---|---|
| [`docker-compose.yml`](docker-compose.yml) | The production stack: Traefik + n8n, all secrets as `${VARS}` |
| [`.env.example`](.env.example) | Every variable the stack needs, with placeholder values |
| [`RUNBOOK.md`](RUNBOOK.md) | Technical guide: deploy, update, back up, restore, troubleshoot |
| [`trigger-dev/`](trigger-dev/) | TypeScript task project plus its GitHub Actions deploy pipeline |

## Key engineering decisions

- **Nothing listens publicly except Traefik.** n8n binds to loopback; Traefik terminates TLS and routes by hostname using Docker labels.
- **Secrets never live in files under version control.** The compose file only references `${VARS}`; the real `.env` stays on the server.
- **HSTS with preload, nosniff and XSS headers** are set as Traefik middleware, not in the app.
- **Execution data is pruned** after 90 days or 50,000 runs, so the disk doesn't fill up.
- **Workflows as code.** Every workflow is exported to JSON and committed after each change (see project 01), so the server can be rebuilt from Git.
- **CI/CD for code tasks.** A push to the main branch runs `npm ci` and deploys to Trigger.dev, using a repository secret for the access token.

## Hardening backlog (what I'm adding as part of my DevOps learning)

- [ ] Pin image versions (`traefik:v3.x`, `n8nio/n8n:1.x`) instead of `latest`, and update deliberately
- [ ] Turn off the Traefik insecure API flag
- [ ] Nightly backups of the `n8n_data` volume to object storage, plus a tested restore
- [ ] Provision the VPS with Terraform and configure it with Ansible
- [ ] Uptime and metrics monitoring (Prometheus + Grafana) with Telegram alerts

## Tech stack

`Linux` · `Docker` · `Docker Compose` · `Traefik` · `Let's Encrypt` · `n8n` · `GitHub Actions` · `Trigger.dev` · `TypeScript` · `Node.js`

## Code composition

YAML ~85% (Docker Compose, CI pipeline) · TypeScript ~15%
