# my-worker

Cloudflare Worker (TypeScript) with health and admin endpoints, basic auth, debug toggle, strict CSP, VS Code tasks, and chat backup utility.

## Endpoints

- `/health`: 200 JSON with timestamp, version, colo
- `/admin/diag`: Requires Basic Auth; returns version, colo, debug state
- `/admin/debug.get`: Requires Basic Auth; returns current debug state
- `/admin/debug.set?on=1|0`: Requires Basic Auth; toggles debug flag

## NPM Scripts

- `npm run cf:dev` – Start Wrangler dev
- `npm run cf:deploy` – Deploy Worker
- `npm run cf:tail` – Stream logs
- `npm run cf:whoami` – Wrangler account info
- `npm run chat:backup` – Backup ChatGPT VS Code storage to `./chat-backups/<timestamp>` and update `./chat-backups/latest`
 - Tasks: `kv:setup:FD_CONFIG`, `kv:setup:FD_LOGS`, or `kv:setup:all` – Create KV namespaces via Wrangler and auto-update `wrangler.toml` IDs

## VS Code

- Tasks: see `.vscode/tasks.json` (cf:dev/deploy/tail/whoami, secrets, lint/test/format)
- Keybindings: Cmd+Shift+D (dev), Cmd+Shift+U (deploy)
- Settings: window restoration, startup ergonomics

## Wrangler Configuration

Edit `wrangler.toml`:

- `name` – Worker name (default: my-worker)
- `compatibility_date` – Already set
- KV: Use tasks `kv:setup:*` to create namespaces and auto-fill IDs, or manually replace placeholder `id` values for `FD_CONFIG` and `FD_LOGS`
- Optional: set `route` and `zone_name` for zone-based routes

### Secrets (never commit)

Set in your shell and run tasks:

```sh
export ADMIN_BASIC_USER="admin"
export ADMIN_BASIC_PASS="strong-password"
# Then in VS Code: run tasks secrets:set:ADMIN_BASIC_USER and secrets:set:ADMIN_BASIC_PASS
```

## How-to

1) Configure KV IDs in `wrangler.toml`.
2) Set admin secrets via tasks (above).
3) Dev: `npm run cf:dev` and hit `/health`.
4) Deploy: `npm run cf:deploy`.
5) Logs: `npm run cf:tail`.
6) Toggle debug: call `/admin/debug.set?on=1` with Basic Auth.
7) KV setup (optional if not yet): Run tasks `kv:setup:all` to create namespaces and auto-update IDs.

## Notes

- No plaintext secrets in repo.
- Debug logs emit only when the debug flag is enabled.
