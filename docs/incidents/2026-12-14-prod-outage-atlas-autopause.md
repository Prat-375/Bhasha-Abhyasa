# Production down for about four weeks: database auto-paused, no alert

**Date:** 2026-11-16 – 2026-12-14 (about 28 days) · **Severity:** High · **Status:** Resolved; one prevention item open · **Incident:** #9

## Summary

The production database (MongoDB Atlas, free tier) was automatically paused after
30 days without a single connection. For about four weeks the website still loaded,
but nothing that needs data worked. No monitoring existed, so nobody noticed until
the project was picked up again. No data was lost.

## Timeline

- **2026-10-16** – Last connection to the production database (a manual backup). The backend on Render's free plan then sleeps whenever nobody visits.
- **2026-11-09** – Atlas emails a warning: "will be automatically paused in 7 days". No action taken.
- **2026-11-16** – Atlas pauses the production cluster.
- **2026-11-17** – The development cluster is paused the same way.
- **2026-12-09** – Restarting the project, the Atlas emails are found in the inbox.
- **2026-12-14** – Cluster resumed in Atlas; live site checked in a private window: login and lessons work.

## Impact

- All 10 registered users could not log in, load lessons or save progress for about four weeks.
- The website itself still loaded (the frontend is hosted separately), so the outage looked like a broken app, not a site that was down.
- No data was lost: Atlas keeps the data of a paused cluster.

## Root cause

Three things combined:

1. **Atlas pauses a free cluster after 30 days with zero connections.**
2. **The backend only connects to the database while it is awake,** and Render's free plan puts it to sleep after about 15 minutes without visitors.
3. **The app had almost no traffic,** so for 30 days nothing woke the backend, and nothing connected to the database.

## Why nobody noticed

- **No uptime monitoring** of any kind.
- **The health endpoint (`/api/health`) answers "ok" without checking the database,** so even a monitor would have shown green.
- **The provider's warning email** arrived a week in advance, but nothing turned it into an action.

## Resolution

Resumed the cluster in the Atlas console and confirmed in a private browser window that login and lessons work.

## Action items

- [x] External uptime check every 5 minutes on the live backend; keeps it awake, so the database connection stays open. Alert email tested with a deliberately failing monitor. (2026-12-14)
- [ ] Health endpoint pings the database and returns 503 when it is unreachable, so the monitor sees database failures, not only a dead backend.
- [ ] Gmail filter: provider emails about pausing or suspension are starred and marked important, so they cannot sit unread.

## Lessons

- **Free tiers fail silently.** A 30-day idle rule is invisible until it fires.
- **"The site loads" is not "the app works."** Monitoring has to check the path users depend on, all the way to the database.
- **An alert that has never fired is untested.** The new monitor's email was proven with a deliberate failure before relying on it.