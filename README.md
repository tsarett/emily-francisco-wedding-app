# Emily & Francisco — Zion Wedding App

This folder is a working installable web app (PWA) built from the wedding guest/activity tracker.

## What already works

- Private wedding-code entry (`ZION2027` by default)
- 139 individual guest names from the joined guest list
- Activity choices for Thursday–Monday
- "My Itinerary" saved on the guest's phone
- Weekend map with tap-to-open Apple Maps / Google Maps directions
- Add-to-home-screen support on iPhone/Android
- Offline caching for the core app after the first visit
- Optional central Google Sheets signup syncing

No guest mailing addresses are included in the public app data.

## Important: local mode vs shared signup mode

As delivered, `backendUrl` in `config.js` is blank. The app works, but each response is stored only on that guest's phone.

To collect everyone's choices into one organizer spreadsheet, connect the included `google_apps_script.gs` to a Google Sheet:

1. Open a Google Sheet.
2. Choose **Extensions > Apps Script**.
3. Paste the contents of `google_apps_script.gs`.
4. Save.
5. Choose **Deploy > New deployment > Web app**.
6. Execute as **Me**.
7. Set access to **Anyone with the link**.
8. Deploy and copy the Web App URL.
9. Paste it into `config.js` after `backendUrl:`.

The script creates an `App Responses` sheet automatically and updates a guest's row when they resubmit.

## Hosting

A PWA must be served over HTTPS. Easy choices include GitHub Pages, Netlify, Cloudflare Pages, or another wedding website host that serves static files.

Upload the *contents* of this folder so `index.html` is at the site root.

## iPhone install

Open the site in Safari > Share > **Add to Home Screen**.

## Android install

Open in Chrome. Use the install prompt or Chrome menu > **Install app / Add to Home screen**.

## Before sending to guests

Edit `config.js` to:
- replace the default wedding access code
- add the final wedding venue
- add the final golf course
- paste the Google Apps Script backend URL

Also edit `data/map_points.json` if you want more restaurants, airports, meeting points, or activity locations.

## Current placeholders

The wedding venue and golf course were not supplied in the source material, so the app deliberately leaves them as placeholders rather than inventing locations.
