# Deployment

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
