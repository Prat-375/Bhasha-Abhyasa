# Password-reset email never sent in production

**Date:** found 2026-12-14; most likely broken since launch in April 2026 · **Severity:** High · **Status:** Cause found, fix planned · **Incident:** #13

## Summary

Most likely since launch, users who clicked "Forgot password" never received the 6-digit code; the page hung on "Sending…". The backend sends email through Gmail over SMTP, and the hosting provider's free plan blocks SMTP, so the connection timed out; the Gmail settings were also never added to production. Nobody noticed because the flow was never tested on the live site, failed emails were not monitored, and the page looked fine at first. The planned fix is to send email over HTTPS through an email service's API.

## Timeline

- **2025-09-26** – The hosting provider (Render) starts blocking outbound SMTP (ports 25, 465, 587) on free web services.
- **2026-04** – App goes live on that free plan, sending email through Gmail SMTP.
- **2026-12-14** – Test on the live site: with an unregistered email the page moves on to "Enter Code" (by design, so the server doesn't reveal which emails exist); with a registered email the page hangs on "Sending…" and no email arrives.
- **2026-12-14** – Cause found: the SMTP connection is blocked and times out. The email settings were also missing from the hosting environment.

## Impact

Any user who forgot their password since launch could not reset it and was locked out of their account and progress.

## Root cause

- **Platform limit:** free web services can't send SMTP traffic.
- **Missing configuration:** the email settings were never set in production.

## Why nobody noticed

- No test of the reset flow after deployment.
- No monitoring of failed email sends.
- For unknown emails, the success reply is identical by design, so the feature looked like it worked.
- No timeout: the page hangs instead of showing an error.

## Action items

- [ ] Send email through an email service's HTTPS API instead of SMTP (works on any host).
- [ ] Timeout on sending, so the user sees an error instead of a hanging page.
- [ ] Store reset codes in the database instead of server memory, which is lost on every restart.
- [ ] After the fix: test the reset flow on the live site and add an automated test.

## Lessons

- **Test the added or updated feature after deploy on the live site.** It would have caught the broken Forgot password feature on the day it was deployed. 
- **Every network call needs a timeout and an error message.** The page hung because the email call had neither. 
- **Email from a host: HTTPS method.** SMTP failed because Render's free plan blocks SMTP completely, to stop spammers since September 2025.
- **Before relying on a free tier, read its limits.** Blocked ports (#13) and the 30-day idle pause (#9) both broke production silently. 