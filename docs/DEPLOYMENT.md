# Deployment

Frontend on Vercel, backend on Render. The frontend is live; the backend needs a
Render account, and the steps below are the whole job.

## Current state

| Piece | Where | Status |
|---|---|---|
| Frontend | https://llm-powered-ai-chatbot-tausifs-projects.vercel.app | live |
| Backend | Render (blueprint in `render.yaml`) | not deployed yet |

Until the backend exists, the site loads and routes correctly but sign-in fails.

## Deploying the backend to Render

1. **Create the services.** Go to <https://dashboard.render.com/blueprints>, choose
   *New Blueprint Instance*, and pick `tausif1337/llm-powered-ai-chatbot`. Render reads
   `render.yaml` and creates the web service, a Postgres database and a Redis instance.
   `DATABASE_URL` and `REDIS_URL` are wired automatically.

2. **Set the five secrets** Render deliberately does not sync. In the service's
   *Environment* tab:

   | Variable | Value |
   |---|---|
   | `GEMINI_API_KEY` | your key from <https://aistudio.google.com/apikey> |
   | `ALLOWED_HOSTS` | the Render hostname, e.g. `chatbot-backend.onrender.com` |
   | `CORS_ALLOWED_ORIGINS` | `https://llm-powered-ai-chatbot-tausifs-projects.vercel.app` |
   | `CSRF_TRUSTED_ORIGINS` | same as above |
   | `FRONTEND_URL` | same as above |

   Paste the Gemini key into the dashboard only. Never commit it.

3. **Deploy.** Render builds `backend/Dockerfile`, runs
   `python manage.py migrate --noinput` as a pre-deploy step, then starts gunicorn with
   uvicorn workers. Confirm it is healthy:

   ```bash
   curl https://<your-service>.onrender.com/readyz/
   # {"status": "ok", "checks": {"database": "ok", "cache": "ok"}}
   ```

4. **Point the frontend at it.**

   ```bash
   cd frontend
   vercel env add VITE_API_BASE_URL production   # https://<your-service>.onrender.com
   vercel deploy --prod
   ```

   `VITE_API_BASE_URL` is read at build time, so the frontend must be rebuilt after
   setting it.

5. **Check it end to end.** Register an account on the Vercel URL and send a message.
   If the reply streams, everything is wired.

### Note on Render's free tier

A free instance sleeps after inactivity and takes ~50s to wake. That cold start lands
on the first chat request and will look like a hang. `render.yaml` therefore specifies
the `starter` plan; drop to free only if you accept that behaviour.

## Vercel notes

`frontend/vercel.json` rewrites every non-asset path to `index.html`, which is what
makes a deep link like `/c/<uuid>` survive a refresh instead of 404ing. It also sets
`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` and `Permissions-Policy`,
and marks hashed assets immutable.

Deployment Protection is disabled on this project so the site is publicly reachable.
Re-enable it in *Project Settings -> Deployment Protection* if you want it private.

## Runtime

ASGI is required -- the chat endpoint streams.

```
gunicorn config.asgi:application \
  --worker-class uvicorn.workers.UvicornWorker \
  --bind 0.0.0.0:8000 --workers 4 \
  --timeout 120 --graceful-timeout 60
```

`--timeout 120` must exceed `GEMINI_TIMEOUT_SECONDS` (60) plus retries, or gunicorn
will kill a worker mid-stream. `--graceful-timeout 60` lets in-flight streams finish
during a rolling deploy.

## Required environment

Everything in `.env.example`. These have no safe default:

| Variable | Notes |
|---|---|
| `SECRET_KEY` | 50+ random characters, unique per environment |
| `DATABASE_URL` | `postgres://user:pass@host:5432/db` |
| `REDIS_URL` | Required -- rate limiting fails closed without it |
| `GEMINI_API_KEY` | Server side only |
| `ALLOWED_HOSTS` | Comma separated, no wildcard |
| `CORS_ALLOWED_ORIGINS` | The frontend origin, exactly |
| `DJANGO_SETTINGS_MODULE` | `config.settings.prod` |

## Release steps

```bash
python manage.py check --deploy --settings=config.settings.prod   # must be clean
python manage.py migrate --noinput
python manage.py collectstatic --noinput                          # done at image build
```

Migrations run before the new image takes traffic. All current migrations are
additive, so old and new code can run concurrently during a rolling deploy.

## Probes

| Probe | Path | Notes |
|---|---|---|
| Liveness | `/healthz/` | Never fails on a dependency; a Redis outage must not restart pods |
| Readiness | `/readyz/` | 503 when Postgres or Redis is unreachable |

## Proxy configuration

Streaming breaks under a buffering proxy. nginx:

```nginx
location /api/chat/ {
    proxy_pass              http://backend;
    proxy_buffering         off;
    proxy_cache             off;
    proxy_read_timeout      180s;
    proxy_set_header        Connection '';
    proxy_http_version      1.1;
    gzip                    off;
}
```

The application already sends `X-Accel-Buffering: no`, which nginx honours; the
explicit block is belt and braces for other proxies in the path.

## Scaling notes

- Streaming connections are long lived. Size on concurrent streams, not requests/sec.
- Each worker holds a DB connection for `DB_CONN_MAX_AGE`. Keep
  `workers x threads x instances` under Postgres `max_connections`, with headroom for
  a rolling deploy.
- Redis is a hard dependency for rate limiting. An outage means throttles cannot be
  evaluated -- `IGNORE_EXCEPTIONS` is off deliberately so this surfaces rather than
  silently disabling the Gemini cost ceiling.
