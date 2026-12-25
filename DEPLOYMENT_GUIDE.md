> **NEXORA-CARE v0.7** · [Windows quick start](NEXORA-QUICKSTART.md) · [Current tests and limits](verification/Integrated.md) · [Model evaluation](NEXORA-CLINICAL-REPORT.md). Use only fictional examples.

**Historical component notes.** These earlier notes may describe different launchers or test runs. The v0.7 guide above takes precedence.

# Private staging guide

No public deployment has been performed. These templates require a separate trial. Keep staging behind access controls and use non-identifiable QA inputs. Do not use the development Compose service as a public database.

1. Use a private Linux VM, encrypted storage, a managed PostgreSQL 16 service with verified TLS and a restricted network. Provide the trusted CA if required. Avoid DATABASE_URL options that disable certificate checks. Take and verify a backup before applying schema changes. Keep the previous image, build, keys and configuration.
2. Build frontend from the project root by entering frontend and running npm ci followed by npm run build. Keep the adjacent backend/src available. Copy only frontend/dist contents to /srv/nexora/web. Use the same origin for API and web. Never copy environment files into this directory.
3. Create backend/.env.staging outside version control from backend/.env.example. Use a secret manager for delivery. Set NODE_ENV=production, APP_ORIGIN to the exact HTTPS origin, COOKIE_SECURE=true, COOKIE_SAME_SITE=lax, PORT=4000, distinct credentials and keys, authenticated TLS mail and the managed DATABASE_URL. Use a restricted runtime DB role with privileges on application tables and sequences. Use a separate schema owner for migrations. Provide a distinct backup key only to the backup process.
4. Create private-staging/uploads on an encrypted volume writable by container UID 1000. Supply current ClamAV signature files in private-staging/signatures and refresh them externally. The read-only API image contains scanning binaries. Missing scanner data will block uploads. Check scan times, disk usage, memory, temporary files and parsing isolation before exposure.
5. Run the following from the project root. Supply the schema-owner URL for the migration through the approved secret injection mechanism. The compiled migration reads the copied SQL from dist/db. Confirm its target first.

```sh
docker compose -f compose.staging.yml build api
docker compose -f compose.staging.yml run --rm --no-deps -e DATABASE_URL api node dist/db/migrate.js
docker compose -f compose.staging.yml up -d api
curl --fail http://127.0.0.1:4000/api/health
```

The migration command requires an exported DATABASE_URL for the schema owner in that shell. Remove that temporary variable immediately after migration. The service reads its runtime credentials from the staging env file. Never log the rendered Compose config or connection string. Test with an isolated clone first. Migrations are additive. On a failed roll-out stop writes, restore previous binaries and check compatibility. For disaster recovery use the isolated backup procedure in OPERATIONS.md. Never remove production volumes during rollback.

6. Configure the host HTTPS proxy from Caddyfile.example, with SITE_HOST set to a controlled hostname and valid DNS. Allow only the proxy to reach loopback port 4000. Verify TLS renewal, cookies, origin policy, worker and WASM loading, upload limits, auth and health endpoints. Disable query-string logging. Expose no PostgreSQL, Ollama or SMTP management endpoint to the public.
7. Inside a container, loopback belongs to that container. An Ollama instance on a Windows PC is unavailable from this Linux deployment. A separate local process sharing the service network namespace or an uncontainerised API next to a private Ollama instance is needed for local inference. Budget for model memory, CPU/GPU, latency and concurrency. Do not open port 11434 publicly. Hosted mode requires consent and a separate transfer review. With no model the checklists still run.
8. Monitor health response, blocked scans, database capacity, error rates, audit failures, CPU and memory, due-job lag, source review dates and backup age. Assign escalation staff and alert delivery outside the app. Use npm run status and npm run sources on the protected operations host with a matching build. Check GET /api/operations using an operator session. Only a DB administrator should provision app_role=operator for an approved account. This role grants aggregate status only. No in-app privilege elevation exists.
9. Schedule protected backups on a separate host with PostgreSQL 16 client tools, a consistent copy of uploads and access to the required keys. Exercise restore, owner isolation, document authentication and rollback every release. Complete SECURITY_AUDIT.md, licensing, accessibility, clinical evaluation and privacy gates before considering a wider deployment.
