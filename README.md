# Living planner

**A habit planner where keeping your habits brings a pixel art world to life.**

![Pixel animals playing in a meadow while flowers bloom](docs/preview.gif)

Each habit is a flower, lotus, star or cottage window. Finish it and it blooms, opens or lights up. Five animals (Snowy, Miso, Pip, Clover and Truffle) live in the scene. They chase, nap, play ball and share snacks with each other, and cheer when you finish something.

Snowy is based on my late dog.

## What it does

- **Today:** habits with streaks, to-dos, water, mood, sleep and a focus timer
- **Calendar:** month and week views, with optional two-way Google Calendar sync
- **Grades:** a CGPA planner with target averages, what-if mode and NTU's Flexible Grading Option (FGO)
- **Dreams:** goals split into steps, a bookshelf and a full-screen yearly story
- **Money and journal:** monthly spending by category, daily pages and a mood calendar
- **Works everywhere:** installs as an app, works offline and syncs between devices

| Koi pond | Grades |
| --- | --- |
| ![Koi pond scene](docs/pond.png) | ![CGPA planner](docs/grades.png) |

Each finished step towards a dream lights a star and lifts its lantern closer to the moon:

![A dream lantern over a night lake](docs/dreams.png)

![Meadow, winter village and night sky on a phone](docs/phone.png)

All names, grades and entries in the screenshots are made up.

## Try it

```
npm start
```

It runs in your browser with no account. To see it full, open **Settings > Restore a backup** and choose `docs/sample-data.json`.

## How it works

- **Pixel scenes.** Each scene is painted on a low-resolution canvas. Every frame is then matched to a small colour palette with ordered dithering. The animals are drawn from text grids on a separate transparent layer, so they stay smooth on wide screens while the costly background redraws less often. See `public/scenes.js`.
- **Sync without overwriting.** Saves send only the fields that changed, and Firestore merges them. If a laptop and a phone both edit the same day offline, both edits survive. See `src/diff.js`.
- **Google Calendar.** Each event gets an ID worked out from its planner ID, so syncing twice never creates a duplicate. The last synced version is remembered to tell which side changed. If both did, the planner wins. See `public/gcal.js`.
- **Privacy.** Security rules limit the database to one verified Google account. The Google Calendar access token is kept in memory only.

Built with plain JavaScript, Canvas, Firebase Authentication, Firestore and Hosting, and a service worker. There is no UI framework.

## Set up your own with sync

You need [Node.js](https://nodejs.org) 20.11 or newer and a free Firebase project.

1. In the [Firebase console](https://console.firebase.google.com), create a project. Enable **Google** under Authentication, create a **Firestore** database in production mode, and set up **Hosting**.
2. Add a web app and paste its config into `public/config.js`.
3. Run `node setup.js`. It asks which Google account to allow, then builds and publishes.
4. For calendar sync, enable the **Google Calendar API** in the same Google Cloud project.

Run the tests with `npm test`.

## Known limits

- Google Calendar syncs by itself for about an hour, then needs a tap. Longer access would need a server.
- The FGO figures follow NTU's rules as I understood them in December 2026. Check with NTU before declaring.

## Credits

- Made by Esther Lee, with [Claude](https://claude.ai) as a coding partner.
- Inspired by the cosy planners shared on Instagram by @codewithimrannn and @kaes.digitals. The code, scenes and animals here are original.
- Fonts: [Pixelify Sans](https://github.com/eifetx/Pixelify-Sans) and [Figtree](https://github.com/erikdkennedy/figtree), under the SIL Open Font License (see `public/fonts`).
