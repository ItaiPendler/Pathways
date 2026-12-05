# PathWays!

You've called a place and gotten hit with the longest, worst call forwarding menu in your life!!

Well no longer!
with Pathways, you can check exactly which numbers you need to press to get to where YOU want to go!


## Backups

There are no Firestore backups or point-in-time recovery: they cost money, so the project runs without them. A bad edit can't be rolled back automatically. The safety nets are the security rules (no deletes, versions must increase, numbers can't be removed) and the client checks that stop a menu from being wiped. If a company is damaged, fix it by hand in the Firebase console (Firestore Database > companies/<companyId>), and raise ersion above its current value.

## Deploying to GitHub Pages

The site is published at https://itaipendler.github.io/Pathways/ by `.github/workflows/deploy.yml` on every push to `main`.

One-time setup:

1. Repo Settings > Pages > Source: **GitHub Actions**.
2. Repo Settings > Secrets and variables > Actions > **Variables**: add every `VITE_*` value from `.env` (the Firebase config and `VITE_RECAPTCHA_SITE_KEY`). They are public in the built app by design.
3. Firebase console > Authentication > Settings > Authorized domains: add `itaipendler.github.io`.
4. reCAPTCHA admin: add `itaipendler.github.io` to the site's domains.

## App Check

Set `VITE_RECAPTCHA_SITE_KEY` in `.env` to a reCAPTCHA v3 site key. When it is set, the app sends App Check tokens. In development a debug token is printed in the browser console; register it under Firebase console > App Check > Apps > Manage debug tokens.
