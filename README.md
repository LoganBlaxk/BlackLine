# BlackLine

BlackLine is a clean, high-contrast planner website for organizing daily tasks, bills, and reminders around the idea: **Plan. Organize. Achieve.**

## Features

- Responsive BlackLine marketing website
- Interactive planner for tasks and bills
- Starter planner items so the demo does not load blank
- Due dates, reminder timing, and progress tracking
- Local browser storage
- Optional local passcode and notification setting
- PWA manifest and service worker assets

## Project Structure

```text
.
├── assets/
│   ├── blackline-logo-cropped.png
│   ├── blackline-logo.png
│   └── blackline-profile-logo.png
├── app.js
├── index.html
├── manifest.webmanifest
├── service-worker.js
└── styles.css
```

## Run Locally

Open `index.html` directly, or serve the folder with any static server:

```bash
python -m http.server 4173
```

Then open:

```text
http://127.0.0.1:4173
```

## Deploy to Vercel

This is a static website and does not need a build step.

Recommended Vercel settings:

- Framework Preset: `Other`
- Build Command: leave blank
- Output Directory: `.`
- Install Command: leave blank

## Notes

Planner data is stored in the visitor's browser with `localStorage`. Notifications only run while the website is open and browser permission is granted.
