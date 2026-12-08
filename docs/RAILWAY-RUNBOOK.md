# Railway Operations Runbook — METROA

Railway project: **metroa** (two services: `api` + `web`).

Two Railway services in one project:

| Service | Dockerfile | Public URL |
|---|---|---|
| **api** | `Dockerfile.railway` | e.g. `https://api-production-xxxx.up.railway.app` |
| **web** | `Dockerfile.frontend.railway` | e.g. `https://web-production-xxxx.up.railway.app` |

Users hit **web**; nginx proxies `/health`, `/api`, and `/static` to **api**.

## 1. Deploy API service

```bash
railway link   # select project
railway service create api   # if not exists
railway up --service api
```

### API environment variables

| Variable | Description |
|---|---|
| `KIRI_API_KEY` | KIRI Engine bearer key (required for new scans) |
| `JWT_SECRET_KEY` | Auth secret (production) |
| `PORT` | Set automatically by Railway |

### API volume

Mount persistent storage at **`/app/backend/storage`** (10GB+).

### Verify API

```bash
curl https://YOUR-API.up.railway.app/health
# {"status":"healthy"}
```

## 2. Deploy frontend (web) service

```bash
railway service create web
```

Set environment on **web** service:

| Variable | Example |
|---|---|
| `BACKEND_URL` | `https://api-production-xxxx.up.railway.app` (no trailing slash) |
| `PORT` | Set automatically by Railway |

Deploy with per-service Dockerfile configured in Railway dashboard or:

```bash
railway up --service web
```

Reference config: [`railway.frontend.toml`](../railway.frontend.toml) → `Dockerfile.frontend.railway`

### Verify frontend

1. Open `https://YOUR-WEB.up.railway.app`
2. Login page should show API banner only if `/health` fails through proxy
3. Upload a test video

## Local build

```bash
./build-local.sh              # API image
./build-local.sh --frontend   # Frontend image (optional)
```

## Rollback

Railway dashboard → service → Deployments → redeploy previous version.

## Custom domain — metroastudio.app

Configured on Railway **web** (`metroastudio.app`, `www.metroastudio.app`) and **api** (`api.metroastudio.app`).

**Web** `BACKEND_URL`: use the **Railway `*.up.railway.app` API URL** until `api.metroastudio.app` resolves in public DNS, then switch to `https://api.metroastudio.app` (no trailing slash). If `BACKEND_URL` points at a hostname that does not resolve, the **web** container nginx will crash-loop.

At your DNS host, add traffic records Railway shows (values change per service — always confirm):

```bash
railway domain status <domain-id> --service web --json
railway domain status <domain-id> --service api --json
railway domain list --service web --json
```

Typical layout:

| Host | Type | Target |
|------|------|--------|
| `@` (apex) | CNAME or ALIAS/ANAME | Railway hostname for `metroastudio.app` |
| `www` | CNAME | Railway hostname for `www.metroastudio.app` |
| `api` | CNAME | Railway hostname for `api.metroastudio.app` |
| `_railway-verify` | TXT | ownership token for apex |
| `_railway-verify.api` | TXT | ownership token for api |
| `_railway-verify.www` | TXT | ownership token for www |

Apex: many registrars cannot use a plain CNAME on `@`; use **ALIAS/ANAME** to the same Railway target, or Railway’s documented A-record set if offered in the dashboard.

After DNS propagates, certificates issue automatically; redeploy **web** if you change `BACKEND_URL`.

## Troubleshooting

| Issue | Fix |
|---|---|
| Demo login fails after rebrand | Use `demo@metroa.app` / `demo123`; restart **api** to run demo-user email migration on the volume |
| Login/API 404 on web domain | Set `BACKEND_URL` on web service to api public URL and redeploy **web**. If `/health` works but `/api/*` is 404, redeploy **web** with current `docker/nginx.frontend.conf.template` (variable `proxy_pass` must use `$request_uri`). |
| **web** service Crashed | Check logs for `host not found in upstream`; set `BACKEND_URL` to `https://api-production-….up.railway.app` until API custom DNS works, redeploy **web** |
| New scans fail immediately | Set `KIRI_API_KEY` on **api** |
| Jobs lost on redeploy | Attach volume on **api** at `/app/backend/storage` |
| Upload fails (413) | nginx `client_max_body_size` is 500m in frontend Dockerfile |

## Cost monitoring

KIRI: about 1 credit per scan. Railway: Hobby/Pro + volume (~$5–20/mo per service). New jobs read `KIRI_API_KEY` only.
