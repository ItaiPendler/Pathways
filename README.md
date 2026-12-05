# PathWays!

You've called a place and gotten hit with the longest, worst call forwarding menu in your life!!

Well no longer!
with Pathways, you can check exactly which numbers you need to press to get to where YOU want to go!


## Backups and restoring a company

Bad edits are undone from Firestore backups. Both are set up once in the Firebase console (Firestore Database):

- **Point-in-time recovery** is on, so data can be read as it was at any moment in the last 7 days.
- **Scheduled backups** run daily and are kept for a few weeks.

To restore a single company:

1. Open the backup (or use point-in-time recovery to read the data at a time before the bad edit), and find the document `companies/<companyId>`.
2. Restore the backup into a new, temporary database (Firestore Database > Backups > Restore), or export the document at that time.
3. Copy the good `lines` (and any other fields) of that one document.
4. In the live database, open `companies/<companyId>` in the console and paste them over the bad data. Set `version` higher than its current value, so the rules and clients accept it.
5. Delete the temporary database.

## App Check

Set `VITE_RECAPTCHA_SITE_KEY` in `.env` to a reCAPTCHA v3 site key. When it is set, the app sends App Check tokens. In development a debug token is printed in the browser console; register it under Firebase console > App Check > Apps > Manage debug tokens.
