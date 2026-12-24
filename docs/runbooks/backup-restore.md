# Runbook: back up and restore the production database

**Purpose:** take an encrypted, verified backup of production and keep a copy off this machine; restore it into dev when needed.
**When to run:** before any change to production or its data; otherwise every two weeks.
Until the automated nightly backup exists, this means up to 14 days of data could be lost (target: 24 hours).
**Time needed:** about 30 minutes.
**Last tested:** backup 2026-12-15 · restore 2026-10-16 (not yet tested on the current laptop)

## Prerequisites

- Docker works without `sudo` (`docker run --rm hello-world`).
- `gpg` installed.
- Password manager entries: the read-only production backup user, the backup passphrase, the dev database user.
- Access to the Atlas console for the production project.

> Replace every `<PLACEHOLDER>` before running a command. A leftover placeholder once printed a password in an error message (incident #14).
>
> Run all steps in **one terminal window**. The variables `D` and `OD` exist only in the window where they were set.

## Back up

### 1. Allow this machine temporarily

Atlas → production project → Network Access → Add IP Address: this machine's IP with `/32`, a comment with the date, **temporary: 6 hours**.

```bash
curl -4 -s https://ifconfig.me; echo
```

### 2. Store the connection string outside the repo

```bash
mkdir -p ~/.bhasha && chmod 700 ~/.bhasha
nano ~/.bhasha/prod.env
# PROD_URI=mongodb+srv://<BACKUP_USER>:<PASSWORD>@<PROD_CLUSTER_HOST>/<DB_NAME>
chmod 600 ~/.bhasha/prod.env
sed 's#://[^@]*@#://USER:***@#' ~/.bhasha/prod.env   # check without showing the password
```

Expected: exactly one line, starting with `PROD_URI=mongodb+srv://USER:***@`. If `PROD_URI=` appears twice or the line contains another `NAME=`, fix the file before running anything: a malformed connection string makes the tools print it, password included, in their error message (incident #16).

### 3. Record the current counts (read-only)

```bash
docker run --rm --env-file ~/.bhasha/prod.env mongo:8 sh -c 'mongosh "$PROD_URI" --quiet --eval "db.getCollectionNames().forEach(c => print(c, db[c].countDocuments()))"'
```

### 4. Dump

```bash
mkdir -p ~/bhasha-backups && chmod 700 ~/bhasha-backups
D=$(date +%F)
docker run --rm --user "$(id -u):$(id -g)" --env-file ~/.bhasha/prod.env -v ~/bhasha-backups:/backup mongo:8 \
  sh -c "mongodump --uri \"\$PROD_URI\" --gzip --archive=/backup/prod-$D.archive.gz"
```

Check: every `done dumping … (N documents)` line matches the counts from step 3.

### 5. Encrypt (passphrase from the password manager)

```bash
gpgconf --reload gpg-agent
gpg --symmetric --cipher-algo AES256 --pinentry-mode loopback --no-symkey-cache ~/bhasha-backups/prod-$D.archive.gz
```

### 6. Prove it decrypts

```bash
gpgconf --reload gpg-agent
gpg --decrypt --pinentry-mode loopback ~/bhasha-backups/prod-$D.archive.gz.gpg \
  | cmp - ~/bhasha-backups/prod-$D.archive.gz && echo "BACKUP DECRYPTS OK"
```

**Do not continue unless it prints `BACKUP DECRYPTS OK`** (incident #7).

### 7. Copy off this machine

```bash
OD=$(wslpath "$(cmd.exe /c 'echo %OneDrive%' 2>/dev/null | tr -d '\r')")
echo "$D"; echo "$OD"          # both must print a value
mkdir -p "$OD/bhasha-backups"
cp ~/bhasha-backups/prod-$D.archive.gz.gpg "$OD/bhasha-backups/"
chmod 600 ~/bhasha-backups/prod-$D.archive.gz.gpg
```

### 8. Clean up

```bash
shred -u ~/.bhasha/prod.env                      # no production access left on this machine
shred -u ~/bhasha-backups/prod-$D.archive.gz     # no plaintext user data at rest (incident #11)
ls -lh ~/bhasha-backups                          # only .gpg files
```

The temporary IP entry in Atlas removes itself after 6 hours.

## Restore into dev

Restores lesson content only; user data never goes to dev. **Never point `--drop` at production.**

```bash
gpg --decrypt --pinentry-mode loopback ~/bhasha-backups/prod-<DATE>.archive.gz.gpg > /tmp/restore.archive.gz
nano ~/.bhasha/db.env     # DEV_ROOT_URI=mongodb+srv://<DEV_USER>:<PASSWORD>@<DEV_CLUSTER_HOST>
docker run --rm --env-file ~/.bhasha/db.env -v /tmp:/backup mongo:8 sh -c 'mongorestore --uri "$DEV_ROOT_URI" --gzip --archive=/backup/restore.archive.gz --drop \
  --nsInclude="<DB_NAME>.vocabs" --nsInclude="<DB_NAME>.grammars" --nsInclude="<DB_NAME>.practiceskills" \
  --nsInclude="<DB_NAME>.practicequestions" --nsInclude="<DB_NAME>.themes" --nsInclude="<DB_NAME>.translations"'
shred -u /tmp/restore.archive.gz
```

Check: dev counts match production for those six collections.

## Troubleshooting

| Symptom | Cause | Fix | Incident |
| --- | --- | --- | --- |
| `ECONNREFUSED 127.0.0.1:27017` | Connection variable is empty | Check the env file exists and starts with `PROD_URI=` | #4 |
| `bad auth` | Wrong or old password; Atlas still applying a change | Wait a minute; recheck the password manager | #6 |
| `Invalid URL` / `ENOTFOUND` | Placeholder left in, or host missing | Run the masked `sed` check; fix the host | #14 |
| `Bad session key` on decrypt | Cached passphrase used | Delete the file, reload the agent, encrypt with `--no-symkey-cache` | #7 |
| File `prod-.archive.gz…` not found | `$D` is empty: new terminal since step 4 | Run `D=$(date +%F)` again, or use the date by hand | – |