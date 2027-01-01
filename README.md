# Gethsemane Kingdom Network Int'l website

Static website for Gethsemane Kingdom Network International (GKNI) and its training arm, the Gethsemane School of Ministry (GSOM). Plain HTML, CSS and JavaScript with no build step.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Church homepage: service times, sermons, testimonies, events, giving, visit and prayer request form |
| `about.html` | Who we are, vision and missions, emblem, founder, journey |
| `arms.html` | The four arms of expression and the six service units |
| `templates/sermons.html` | Sermons, served at `/sermons.html` by `api/sermons.js`, which puts every message from Rooted in the page |
| `story.html` | Our story |
| `gsom.html` | Gethsemane School of Ministry: courses, training, values, Wave 7 (registration closes 30 January 2027) |
| `register.html` | GSOM Wave 7 registration form |
| `welcome.html` | "You're registered" page shown after the GSOM form is submitted (WhatsApp group + roadmap) |
| `terms.html` | GSOM terms and conditions (linked from the registration form) |
| `privacy.html` | Privacy policy for the app, Rooted and this website, served at `/privacy` |
| `terms-of-use.html` | Terms of use for the app, Rooted and this website, served at `/terms-of-use` |
| `delete-account.html` | How to have an app account or Rooted information deleted, served at `/delete-account` |

Images live in `img/` (GSOM images in `img/gsom/`).

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

## Search engines, AI assistants and reports

- **Page details:** the block between `<!-- search:start -->` and `<!-- search:end -->` in each page's head holds its title, description, share picture and church facts (schema.org). If a service time, address, phone or FAQ answer changes on a page, change it there and in `llms.txt` too. On `gsom.html` the title and description sit just under that block.
- **`robots.txt`, `sitemap.xml`, `llms.txt`:** add a new public page to the sitemap, and to `llms.txt` if people would ask about it.
- **Sermons page:** edit `templates/sermons.html`. It needs `vercel dev` or a preview deployment to show the messages; a plain local server doesn't run `api/`.
- **Reports:** `js/site-events.js` counts GSOM registrations, app visits, messages opened, directions, giving and contact presses. They show in Vercel, under Analytics, Events. It never sends anything a visitor typed.
- **Tagged links:** share `https://gethsemaneglobal.org/gsom?utm_source=whatsapp` (or `telegram`, `flyer`, `facebook`) to see where visits come from, under the event "Came from a tagged link".

## Before going live

- **Wave 7 registration is connected.** `register.html` sends each registration to the Google Form "GSOM Wave 7 Registration (website)" in the GSOM (gsom.gkni@gmail.com) Drive. If questions are added or renamed there, update `FORM_FIELDS` in `register.html` with the new entry ids.
- **The prayer form is connected.** `index.html` sends it to Rooted (`/api/v1/prayer-requests`), which mails it to prayers@gethsemaneglobal.org and keeps no copy.
- **The newsletter sign-up is not connected** (`index.html`): it only shows a preview message.
- **Church addresses (confirmed 22 Dec 2026):** services are held at Treasure Spring Auditorium, opposite RCF, Bida, Niger State (Visit us "Service venue"); the church office is opposite Federal Polytechnic, off Doko Road, Bida, Niger State (Visit us "Church office"). GSOM onsite classes keep the Fed Poly wording from 19 Dec.
- **Get directions is off (24 Dec 2026):** Treasure Spring isn't on Google Maps, so the search it used showed a hall in Abuja first. To bring it back, get the exact map pin and add this after the `</dl>` in Visit us, in `index.html`. `PIN` is the latitude and longitude, like `9.0000,6.0000`:
  `<a class="pill line" href="https://www.google.com/maps/search/?api=1&amp;query=PIN" target="_blank" rel="noopener" style="justify-self:start">Get directions<span class="ar"><svg aria-hidden="true"><use href="#ext"/></svg></span></a>`
  The "Where is Gethsemane" answer had the same link after its last sentence.
- **Links with no destination:** App Store / Google Play badges, and "Terms and conditions apply" on the GSOM page.
- **Content to confirm with the church:** the "80+ students" figure and the timeline on the About and Story pages.
