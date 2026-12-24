# Drill: bad database connection and database outage

**Date:** 2026-12-24 · **Environment:** local, `docker compose` (backend image from step 20, local MongoDB) · **Plan step:** 23

## Why

The backend depends on one database. This drill checks what users and the operator see when the connection string is wrong, and when the database disappears while the app is running: does it fail clearly and fast, does it leak the password, and does it recover by itself?

## How

Each case was run against the Compose setup. A broken connection string was tested in a throwaway extra container (`docker compose run --rm --no-deps -e MONGO_URI=… backend`), so the running app was not touched.

## Results

| Case | Before the fix | After the fix |
| --- | --- | --- |
| 1. Wrong hostname | `getaddrinfo ENOTFOUND`, exit code 1 after **31.7 s** | Same error, exit code 1 after **11.5 s** |
| 2. Malformed string containing a (fake) password | `Protocol and host list are required in the uri`, exit code 1 after 1.6 s; password **not** printed | unchanged |
| 3. Database stopped while the app runs | `/api/health`: `503` in 0.009 s · lesson request: `500` after **30.0 s** | `/api/health`: `503` in 0.008 s · lesson request: `500` after **10.0 s** |
| 4. Database started again | `/api/health` back to `200` on the first check (under 5 s), no restart needed | not re-run (the fix does not touch reconnecting) |

## What went well

- A broken connection string stops the backend with a clear one-line error and exit code 1. In production this means the deploy fails and the previous version keeps serving.
- No password appears in any error message. The app logs only `error.message`, and the database driver does not include credentials in it (incidents #14 and #16 came from the `mongosh` tool, not from the app).
- The health check reports the outage immediately, so the uptime monitor alerts within one check.
- The app reconnects by itself when the database returns.

## Finding

While the database was unreachable, every normal request waited **30 seconds** before failing. The same 30-second wait delayed startup failures. Both come from the database driver's default server selection timeout of 30 s.

## Fix

`serverSelectionTimeoutMS: 10000` in `backend/src/config/db.js`. Requests and startup now give up after 10 s. Not 5 s: in production the connection goes over the internet to Atlas (DNS lookup for the `+srv` address, then TLS), and a startup that fails for no real reason would be worse than waiting.

## Still open

- During an outage, requests answer `500` ("server error") instead of `503` ("temporarily unavailable"). Needs a central error handler that recognises database errors.
- 10 s is still a long wait for a user. A shorter timeout per request, or a clear "database unavailable" message in the frontend, would help.

## Next run

Repeat after any change to the database connection, and once against the Azure setup (step 37).
