# Incidents

Every problem found while rebuilding the DevOps setup of Bhasha Abhyāsa, newest first.
Numbers are permanent IDs: they are never reused or renumbered.

**Severity:** High = users affected or data at risk · Medium = security or recovery weakened · Low = setup friction

| # | Date | Problem | Severity | Status | Write-up |
| --- | --- | --- | --- | --- | --- |
| 22 | 2026-12-25 | Rate limiter counted proxy addresses instead of visitors on the hosting platform | Medium | Resolved the same day: visitors identified by the header the platform's edge sets; checked live, including that the header cannot be faked | – |
| 21 | 2026-12-25 | Unused API route listed every user with email and password hash; content could be added without login | High | Resolved the same day: routes removed, tests added; only the operator's own test accounts were affected | – |
| 20 | 2026-12-17 | Known vulnerabilities in production dependencies (database driver, web framework internals) | Medium | Resolved: 5 → 0 by patch updates and a major upgrade of the database library | – |
| 19 | 2026-12-17 | Password-reset code could be guessed: no limit on wrong attempts | High | Resolved the same day: code deleted after 5 wrong attempts; regression test added | – |
| 18 | 2026-12-17 | New email API key not allowed to send transactional email | Low | Resolved: permission added, key kept limited to sending email | – |
| 17 | 2026-12-17 | Deploy failed: connection options pasted twice into the database connection string | Low | Resolved. The failed deploy never went live | – |
| 16 | 2026-12-17 | New production database password printed in an error message during a connection test | Medium | Resolved: password changed before the new user was ever used | – |
| 15 | 2026-12-15 | Live app connected to production with full admin rights | Medium | Resolved: app moved to a read/write user on one database, admin user deleted | – |
| 14 | 2026-12-14 | Dev database password shown in an error message, shared in a screenshot | Medium | Resolved: user recreated with least privilege, admin user deleted | [Credentials exposed](2026-10-16-db-credentials-exposed.md) |
| 13 | 2026-12-14 | Password-reset email never sent in production (hosting blocks SMTP) | High | Resolved: email sent over an HTTPS API with a 10-second timeout | [Password-reset email](2026-12-14-password-reset-email-blocked.md) |
| 12 | 2026-12-14 | Password-manager master password forgotten. Secrets and backup passphrase locked | High | Resolved: secrets rebuilt from their sources, new backup taken | [Unusable backups](2026-10-16-unreadable-encrypted-backup.md) |
| 11 | 2026-12-14 | Work laptop dead | High | Recovered. Old disk still to be wiped | – |
| 10 | 2026-11-17 – 2026-12-14 | Dev database auto-paused after 30 idle days | Low | Resolved | – |
| 9 | 2026-11-16 – 2026-12-14 | Production down about 4 weeks: database auto-paused, no alert | High | Resolved: uptime alert added; health check now reports database outages (503) | [Production outage](2026-12-14-prod-outage-atlas-autopause.md) |
| 8 | 2026-10-16 | Personal email address published in a public commit | Low | Resolved: noreply address used from now on | – |
| 7 | 2026-10-16 | Encrypted backup could not be decrypted | Medium | Resolved | [Unusable backups](2026-10-16-unreadable-encrypted-backup.md) |
| 6 | 2026-10-16 | "bad auth" right after rotating a database password | Low | Resolved | – |
| 5 | 2026-10-16 | Production database password shown in a shared screenshot | High | Resolved: rotated within minutes | [Credentials exposed](2026-10-16-db-credentials-exposed.md) |
| 4 | 2026-10-16 | Shell variable empty after pasting a secret | Low | Resolved | – |
| 3 | 2026-10-16 | Local project folders deleted. Production secrets existed only in the hosting dashboard | High | Resolved | – |
| 2 | 2026-10-16 | Package manager error: HashiCorp repository signing key missing | Low | Open: fix before installing Terraform | – |
| 1 | 2026-10-16 | Docker Compose missing and Docker permission denied on WSL2 | Low | Resolved | – |

## Recurring lessons

- **A backup is only real after a restore or decrypt test** (#7, #12).
- **Secrets leak through more than the command line:** error messages print them too (#5, #14).
- **Free tiers have silent limits:** idle pauses and blocked ports broke production without any alert (#9, #13).
- **One secret protecting everything is a single point of failure** (#12).
- **Give every credential only the rights it needs** (#15, #18).
- **Check a secret's format before using it, without printing it** (#16, #17).
- **Reading nearby code finds problems nobody reported** (#19).
- **Dependencies age silently. Check them on every change** (#20).
- **Unused code is still attack surface: remove routes nobody calls** (#21).
- **Check behaviour in production, not configuration: the tests passed and the setting looked right** (#22).