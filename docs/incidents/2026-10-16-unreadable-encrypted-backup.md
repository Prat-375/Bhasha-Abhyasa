# Backups that could not be used (twice)

**Dates:** 2026-10-16 and 2026-12-14 · **Severity:** Medium (#7), High (#12) · **Status:** Resolved · **Incidents:** #7, #12

## Summary

Twice, a production backup existed but could not be used. In October, gpg silently reused a cached passphrase, so the saved passphrase did not open the encrypted file. The decrypt test caught this before anyone relied on it, and the backup was encrypted again. In December, the backup itself was intact, but its passphrase was stored only in a password manager whose master password had been forgotten, and the only unencrypted copy was on a dead laptop. For one day production had no usable backup, until a new one was taken, encrypted with a new passphrase and decrypt-tested on 2026-12-15.

## Timeline

- **2026-10-16** – First production backup taken and encrypted with gpg (AES-256).
- **2026-10-16** – Decrypt test fails with "Bad session key": gpg had silently reused a passphrase cached from an earlier, cancelled attempt (#7).
- **2026-10-16** – File deleted, cache cleared (`gpgconf --reload gpg-agent`), encrypted again with `--no-symkey-cache`; decrypt test passes, byte-identical (`cmp`). Encrypted copy stored in OneDrive.
- **2026-12-14** – After the work laptop died (#11), the password-manager file opens on the new laptop only with its master password, which is forgotten (#12). The backup passphrase was stored inside it, so the off-site backup can no longer be decrypted.
- **2026-12-14** – Secrets rebuilt from their sources: hosting dashboards for app settings, password resets in Atlas for database users.
- **2026-12-15** – New backup taken with the read-only user, encrypted with a new passphrase, decrypt test passed, copy in OneDrive. Unreadable October copy and the local plaintext archive deleted.

## Impact

- **#7:** none, because the test caught it before anyone relied on the backup.
- **#12:** from 2026-12-14 until 2026-12-15, production had **no usable backup**; the only unencrypted copy sits on a dead laptop's disk.

## Root cause

- **#7:** a cached passphrase was used without asking.
- **#12:** a single secret, used rarely and stored nowhere else, protected both the vault and the key to the backups.

## Resolution

Every backup is now decrypt-tested before it counts. New vault with a memorable multi-word passphrase, written down twice.

## Action items

- [x] Encrypt with `--no-symkey-cache`; always run the decrypt test.
- [x] Master passphrase of six random words; written copy at home, a second copy with a trusted person.
- [ ] Quarterly check: open the vault and decrypt the latest backup.
- [ ] Wipe or destroy the old laptop's disk before it leaves the house.

## Lessons

- **A backup counts only after a restore or decrypt test.** Without the test, October's backup would have failed on the day it was needed.
- **Never let tools remember a passphrase during a backup.** `--no-symkey-cache` and clearing the agent make gpg use exactly what was typed.
- **The key to the backups must not depend on a single forgotten secret.** The master passphrase is now six memorable words, written down twice and practised.
- **Plaintext copies of user data are a liability.** Only the encrypted file is kept; the dead laptop's disk is a reminder of why.