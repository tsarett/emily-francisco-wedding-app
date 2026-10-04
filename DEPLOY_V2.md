
# V2 deployment steps

## 1. Test on your computer
Unzip the folder and run either:

Windows:
`py -m http.server 8000`

Mac:
`python3 -m http.server 8000`

Then open:
`http://localhost:8000`

Wedding code: `ZION2027`

## 2. Connect responses to Google Sheets
Use `google_apps_script.gs` exactly as described in the main README. Once deployed,
paste the Apps Script Web App URL into `config.js` as `backendUrl`.

## 3. Put the app online
Upload the *contents* of the unzipped folder to any HTTPS static web host:
- Netlify
- GitHub Pages
- Cloudflare Pages
- your wedding website host

Once online, guests can install it on their phone home screen.

## 4. Before sending invitations
Update in `config.js`:
- wedding access code
- final wedding venue
- final golf course
- organizer contact information
- backend URL

Update `data/map_points.json` for any additional restaurants, airports, group meeting points, shuttle pickup points, or activities.

## 5. What's new in V2
- English / Spanish switch
- guest name search
- map filters
- cleaner phone navigation
- personal itinerary edit flow
- centralized-response backend retained
