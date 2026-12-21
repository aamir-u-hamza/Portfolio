# Runbook: Self-Hosted n8n Platform

Step-by-step operations guide for the stack in [`docker-compose.yml`](docker-compose.yml).

## 1. Prerequisites

- A Linux VPS (2 vCPU / 8 GB is plenty) with Docker Engine and the Compose plugin
- A domain with an `A` record for `n8n.<your-domain>` pointing at the VPS
- Ports 80 and 443 open in the firewall; SSH restricted to key-based login

## 2. First deploy

```bash
# on the server
mkdir -p /docker/n8n && cd /docker/n8n
# copy docker-compose.yml and .env.example here, then:
cp .env.example .env && chmod 600 .env && nano .env

docker volume create n8n_data
docker volume create traefik_data
docker compose up -d
docker compose logs -f traefik   # watch the certificate get issued
```

Open `https://n8n.<your-domain>`, create the owner account, then add credentials (QuickBooks OAuth2, Gmail OAuth2, Telegram) in **n8n → Credentials**.

## 3. Deploy a workflow from Git

```bash
scp workflows/wf3-monthly-reconciliation.json server:/local-files/
docker compose exec n8n n8n import:workflow --input=/files/wf3-monthly-reconciliation.json
```

Then open the workflow, select your credentials on each node, and replace the `REPLACE_WITH_*` placeholders. Workflows import **inactive**: test with the manual trigger before activating.

## 4. Update n8n

```bash
cd /docker/n8n
docker compose pull n8n
docker compose up -d n8n
docker compose logs --tail=50 n8n
```

## 5. Back up and restore

```bash
# back up the n8n volume (workflows, credentials, execution history)
docker run --rm -v n8n_data:/data -v "$PWD":/backup alpine \
  tar czf /backup/n8n_data-$(date +%F).tgz -C /data .

# restore into an empty volume
docker compose down
docker run --rm -v n8n_data:/data -v "$PWD":/backup alpine \
  sh -c "rm -rf /data/* && tar xzf /backup/n8n_data-YYYY-MM-DD.tgz -C /data"
docker compose up -d
```

The volume backup holds both the stored credentials **and** the key that decrypts them (n8n keeps it in `/home/node/.n8n/config` unless `N8N_ENCRYPTION_KEY` is set). Treat every backup as a secret: encrypt it before it leaves the server. Better still, set `N8N_ENCRYPTION_KEY` in `.env`, keep `.env` in a password manager, and the backup alone can't decrypt anything.

## 6. Troubleshooting

| Symptom | Check |
|---|---|
| Browser shows a certificate warning | `docker compose logs traefik \| grep -i acme`: DNS must point at the server and port 443 must be open |
| 404 from Traefik | The `Host()` rule must match `SUBDOMAIN.DOMAIN_NAME` exactly |
| Webhooks return the wrong URL | `WEBHOOK_URL` and `N8N_PROXY_HOPS=1` must be set |
| `$env.X` is empty in a workflow | The variable must be in `.env` **and** listed under `environment:` in the compose file, then `docker compose up -d` |
| Disk filling up | Check the `EXECUTIONS_DATA_*` pruning settings and `docker system df` |

## 7. Trigger.dev pipeline

`trigger-dev/ci/deploy-trigger-dev.yml` is the GitHub Actions workflow. It runs on every push to the main branch:

1. Check out the code and set up Node 20 with npm cache
2. `npm ci`
3. `npx trigger.dev@latest deploy`, authenticated by the `TRIGGER_ACCESS_TOKEN` repository secret

To use it, copy it to `.github/workflows/` in the Trigger.dev repo and set `TRIGGER_PROJECT_REF` and `TRIGGER_ACCESS_TOKEN`.
