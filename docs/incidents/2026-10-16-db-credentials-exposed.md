# Database credentials exposed in shared screenshots (twice)

**Dates:** 2026-10-16 and 2026-12-14 · **Severity:** High (#5), Medium (#14) · **Status:** Resolved · **Incidents:** #5, #14

## Summary

Twice, a database password left this machine in terminal output that was shared with an external assistant during troubleshooting. The first time, the production password was typed on the same line as `read -rs`, so the command treated it as text and showed it on screen. The second time, a placeholder (`<dev cluster host>`) was left in the dev connection string instead of the real address. mongosh rejected it and printed the whole connection string, password included, in its error message. In both cases, nothing checked the output for secrets before it was shared. The production password was rotated within minutes, and the dev user was recreated with least-privilege rights.

## Timeline

- **2026-10-16** – A connection string with the production read-only backup user's password is typed directly after a `read` command, so it appears on screen and in a shared screenshot (#5).
- **2026-10-16** – Password rotated in Atlas within minutes; the old one stops working at once.
- **2026-12-14** – A connection test fails with `TypeError: Invalid URL` because a placeholder was left in the string. The tool prints the whole connection string, including the dev user's password, in its error; that screenshot is shared (#14).
- **2026-12-14** – Investigating shows the dev user didn't exist; the dev project only had a default admin user from the Atlas setup wizard.
- **2026-12-14** – Dedicated dev user created with read/write access to the app's database only; the admin user deleted; connection test passes.

## Impact

- **#5:** anyone with the image could read all production data, including users' emails and password hashes, until the rotation minutes later.
- **#14:** dev holds lesson content only and no user data, but it was still a working credential to a database.

## Root cause

- **#5:** the secret was placed on the command line, which is shown on screen and kept in shell history.
- **#14:** a different route: the tool echoed the secret in its own error output.
- **Both:** screenshots were shared without checking them for credentials.

## Resolution

Both credentials rotated or removed. Least-privilege dev user created; the over-privileged admin user deleted.

## Action items

- [x] Secrets go into a `chmod 600` env file outside the repo, never on the command line.
- [x] Before sharing any screenshot, check commands **and output** for anything between `://user:` and `@`.
- [x] Masked check for connection strings: `sed 's#://[^@]*@#://USER:***@#' <file>`.

## Lessons

- **Replace every placeholder before running a command.** A leftover `<…>` caused the second leak.
- **Secrets live in a `chmod 600` env file, never in a command.** Typing it after `read -rs` caused the first leak.
- **Mask connection strings before showing them,** e.g. `sed 's#://[^@]*@#://USER:***@#'`.
- **Error messages print secrets too.** Check the output, not only the command, before sharing it.