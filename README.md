# Anjali & Shailesh | Wedding Invitation

A mobile-first, burgundy-and-antique-gold digital wedding invitation built with
React, TypeScript, Vite, React Three Fiber (Three.js) and Framer Motion.

## The experience (in order)

1. **Temple doors (3D)**: the screen starts dark, warm light rises on velvet curtains, the curtains draw apart to reveal a carved temple doorway with garlands and lit brass lamps. Tap **Open the invitation**: the carved doors swing open in 3D, the camera walks through, and warm lamplight (never white) carries into the main card. Music starts on this tap.
2. **Main card**: an ivory card inside a cusped sandstone arch, with a kalash emblem, the shloka, the couple's names in script and the traditional title, rising toward you from depth and tilting with your finger or phone.
3. **Forever Promised + date reveal**: guests scratch away a gold-foil arch to reveal the date and time, with a light sweep across the card. **Save the date** opens Google Calendar.
4. **Our Families**: the groom's and bride's parents and family names.
5. **With Grateful Hearts**: a couple photo with parallax, and a message card that tilts into place.
6. **Blessed by tradition**: a velvet panel with the monogram and a live countdown, plus **Add to calendar** (Google, or an .ics file for Apple and Outlook).
7. **Venue**: the venue name, day and time, address, an embedded Google Map, and **Google Maps** / **Waze** buttons.
8. **Kindly RSVP**: currently switched off (the component is kept in src/components/Rsvp.tsx; add `<Rsvp />` back in App.tsx to restore it).
9. **Thank you**: the couple photo and the signature.

A floating music button (bottom right) is available on every screen after opening.

## Content

All text is in English and comes from the family's invitation (`src/config.ts`):
couple and families, the three ceremony days (2, 3 and 4 December 2026), the wedding and reception
at Geetanjali Community Hall, Kharagpur (7:00 PM onwards), the family greeting, the children's message and contacts.
The venue buttons open the exact pin the family shared (https://maps.app.goo.gl/2T7GonDUo783xaYE6).

## Deploying

`.github/workflows/deploy.yml` builds `dist/` and publishes it to GitHub Pages on every push to `main`
(in the repository: Settings → Pages → Source: GitHub Actions).

## Personalise it, all in `src/config.ts`

Every name, date, venue, message, photo and song lives in **`src/config.ts`**.
Values marked `PLACEHOLDER` are sample text and must be replaced.

- **Photos:** put files in `public/media/` (e.g. `public/media/couple-1.jpg`) and set
  `photos.gratitude: 'media/couple-1.jpg'` and `photos.thankYou: 'media/couple-2.jpg'`.
  Portrait images about 1080×1600 work best. **Until then, AI-generated stand-in couple photos are shown. They are not the real couple and must be replaced.**
- **Music:** the song is "Mangal Rang". Put the licensed file at `public/media/mangal-rang.mp3` and set `music.src: 'media/mangal-rang.mp3'`.
  With no file set, no music plays and the music button stays hidden (no substitute track).
- **Date:** `event.dateTime` uses ISO format with the venue's time-zone offset
  (`2027-02-18T18:30:00+05:30`). The weekday, countdown and calendar files update automatically.
- **Map:** set `venue.mapQuery` to the venue's exact Google Maps name or `"lat,lng"`.

## Run & build

```bash
npm install
npm run dev            # http://localhost:5173
npm run build          # production build in dist/ (upload to Netlify, Vercel, GitHub Pages…)
npm run build:single   # one self-contained dist-single/index.html (easy to share/preview)
```

Netlify: drag the `dist/` folder onto https://app.netlify.com/drop.

## Connecting RSVP to a real backend

Out of the box the RSVP runs in **prototype mode**. It validates, shows the confirmation,
and saves the guest's reply **on their own device only**, so the couple won't receive it.
To collect replies, set `rsvp.endpoint` in `config.ts`. The form POSTs this JSON:

```json
{ "name": "Priya Sharma", "attending": true, "guests": 3, "wish": "…", "submittedAt": "2027-01-10T09:12:00.000Z" }
```

### Option A: Google Sheets (free, about 5 minutes)
1. Create a Google Sheet with headers `submittedAt | name | attending | guests | wish`.
2. Open **Extensions → Apps Script** and paste:
   ```js
   function doPost(e) {
     const d = JSON.parse(e.postData.contents);
     SpreadsheetApp.getActiveSheet().appendRow([d.submittedAt, d.name, d.attending ? 'Yes' : 'No', d.guests, d.wish]);
     return ContentService.createTextOutput('ok');
   }
   ```
3. **Deploy → New deployment → Web app**, set Execute as *Me* and Access *Anyone*, then copy the URL.
4. Paste the URL into `rsvp.endpoint`. The site detects Apps Script and sends in a compatible way.

### Option B: Formspree / Getform
Create a form, then set `rsvp.endpoint` to its URL (e.g. `https://formspree.io/f/abcd1234`).
Replies arrive by email or in their dashboard.

### Option C: WhatsApp
Set `rsvp.whatsappNumber` (country code plus number, digits only). After submitting, guests get a
**Send on WhatsApp** button with their reply pre-written. This works alongside either option above.

## Performance & fallbacks

- The 3D scenes are code-split and load lazily. The decorative 3D in later sections mounts only near the viewport and pauses off-screen.
- Pixel ratio is capped, and devices with 4 cores or fewer get no shadows and a lower resolution.
- Without WebGL, the opening falls back to CSS 3D doors that use the same carved textures.
- `prefers-reduced-motion` is respected.
- The look comes from photographic plates in `src/assets/img/` (WebP, about 2 MB total), generated with an image model and processed (doorway cut to alpha, green-screen keying for cards, garlands, kalash and seal). See `src/assets.ts` for the list and the measured doorway geometry. To swap a plate, replace the file with one of the same framing.

## Project structure

```
src/
  config.ts              ← all personal details
  App.tsx                ← section order & opening flow
  components/            ← Intro, Hero, DateReveal, Families, Gratitude, Countdown, Venue, Rsvp, ThankYou…
  assets.ts              ← photographic plates + doorway geometry
  assets/img/            ← venue plate, doors, curtain, cards, paper, gold leaf, garlands, couple stand-ins…
  three/IntroScene.tsx   ← 3D opening: lit plate, cloth curtains, hinged door leaves, lamp glow, camera walk
  lib/                   ← date & calendar helpers, RSVP submit, music
```

Dev aid: add `?curtains=0.5` or `?doors=0.5` to the URL to freeze the opening at a given point.
