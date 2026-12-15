# Incidents

Every problem found while rebuilding the DevOps setup of Bhasha Abhyāsa, newest first.
Numbers are permanent IDs: they are never reused or renumbered.

**Severity:** High = users affected or data at risk · Medium = security or recovery weakened · Low = setup friction

| # | Date | Problem | Severity | Status | Write-up |
| --- | --- | --- | --- | --- | --- |
| 14 | 2026-12-14 | Dev database password shown in an error message, shared in a screenshot | Medium | Resolved: user recreated with least privilege, admin user deleted | [Credentials exposed](2026-10-16-db-credentials-exposed.md) |
| 13 | 2026-12-14 | Password-reset email never sent in production (hosting blocks SMTP) | High | Cause found, fix planned | [Password-reset email](2026-12-14-password-reset-email-blocked.md) |
| 12 | 2026-12-14 | Password-manager master password forgotten; secrets and backup passphrase locked | High | Resolved: secrets rebuilt from their sources, new backup taken | [Unusable backups](2026-10-16-unreadable-encrypted-backup.md) |
| 11 | 2026-12-14 | Work laptop dead | High | Recovered; old disk still to be wiped | – |
| 10 | 2026-11-17 – 2026-12-14 | Dev database auto-paused after 30 idle days | Low | Resolved | – |
| 9 | 2026-11-16 – 2026-12-14 | Production down about 4 weeks: database auto-paused, no alert | High | Resolved; database-aware health check planned | [Production outage](2026-12-14-prod-outage-atlas-autopause.md) |
| 8 | 2026-10-16 | Personal email address published in a public commit | Low | Resolved: noreply address used from now on | – |
| 7 | 2026-10-16 | Encrypted backup could not be decrypted | Medium | Resolved | [Unusable backups](2026-10-16-unreadable-encrypted-backup.md) |
| 6 | 2026-10-16 | "bad auth" right after rotating a database password | Low | Resolved | – |
| 5 | 2026-10-16 | Production database password shown in a shared screenshot | High | Resolved: rotated within minutes | [Credentials exposed](2026-10-16-db-credentials-exposed.md) |
| 4 | 2026-10-16 | Shell variable empty after pasting a secret | Low | Resolved | – |
| 3 | 2026-10-16 | Local project folders deleted; production secrets existed only in the hosting dashboard | High | Resolved | – |
| 2 | 2026-10-16 | Package manager error: HashiCorp repository signing key missing | Low | Open: fix before installing Terraform | – |
| 1 | 2026-10-16 | Docker Compose missing and Docker permission denied on WSL2 | Low | Resolved | – |

## Recurring lessons

- **A backup is only real after a restore or decrypt test** (#7, #12).
- **Secrets leak through more than the command line:** error messages print them too (#5, #14).
- **Free tiers have silent limits:** idle pauses and blocked ports broke production without any alert (#9, #13).
- **One secret protecting everything is a single point of failure** (#12).