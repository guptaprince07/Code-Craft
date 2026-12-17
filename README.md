# Placify

**Prepare smarter. Get placed faster.**

Placify is a campus placement preparation portal built with React and Vite. It brings aptitude, programming, core CS and career preparation into one place: learn each topic, take timed mock tests, practise coding problems, build a résumé and track your progress.

**Live site:** https://guptaprince07.github.io/Code-Craft/

> Built by **Team Code Craft**. Placify is a front-end project: it runs entirely in the browser, with no backend yet.

---

## Features

- **16 prep modules in 4 tracks:** Aptitude, Coding, Core CS and Career, each with a topic list.
- **Mock tests for every topic**, plus a full test for every module.
- **Company-wise mock sets** (TCS, Infosys, Wipro, Accenture, Cognizant). These are pattern-style mixes of our own question banks, not official papers.
- **Test engine:** countdown timer, shuffled questions and options, mark for review, question palette, submit confirmation, one-minute warning, keyboard shortcuts, focus mode, and resume after refresh.
- **Score results:** score ring, correct / wrong / skipped, time per question, a comparison with your last attempt, and a full answer review.
- **Progress page:** attempt history, score chart, day streak, weak topics and a recommended next topic.
- **Practice lab:** coding problems with hints, approaches and solved tracking.
- **Résumé builder:** live preview and PDF download through the print dialog.
- **Live module search** with a "More modules coming soon" state when nothing matches.
- **Onboarding:** a first-visit question about your goal and level builds a study plan on the home page.
- **Sign-in:** email accounts, plus Google login (needs a Google Client ID, see below).
- **UI:** dark theme, 3D hero with mouse parallax, tilt and spotlight cards, scroll reveal animations, image gallery carousel, toasts, page transitions, and a fully responsive layout with a hamburger menu and a mobile tab bar.
- **Accessibility:** keyboard-focusable cards, real links, visible focus rings, reduced-motion support.

## Tech stack

- React 18 (hooks: `useState`, `useEffect`, `useRef`)
- Vite 5
- Plain CSS (no UI framework)
- Hash-based routing (no router dependency, so GitHub Pages works without extra setup)
- `localStorage` for saved data

## Getting started

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/guptaprince07/Code-Craft.git
cd Code-Craft
npm install
npm run dev
```

Open the address Vite prints (usually http://localhost:5173).

| Command           | What it does                        |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start the development server        |
| `npm run build`   | Create a production build in `dist` |
| `npm run preview` | Preview the production build        |

## Google sign-in (optional)

Email sign-in works out of the box. For Google sign-in:

1. In the [Google Cloud Console](https://console.cloud.google.com/), create an **OAuth client ID** of type *Web application*.
2. Add these under **Authorized JavaScript origins** (origins only, no paths):
   - `http://localhost:5173`
   - `https://YOUR-USERNAME.github.io`
3. Copy `.env.example` to `.env` and set your client ID:

   ```
   VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   ```

Without a client ID, the Google button shows a message instead of signing in.

## Deploy to GitHub Pages

The repo includes a workflow (`.github/workflows/deploy.yml`) that builds the site and publishes it on every push to `main`.

1. Push the project to GitHub.
2. Go to **Settings → Pages → Source** and choose **GitHub Actions**.
3. Open the **Actions** tab to watch the build. When it finishes, the site is live at `https://YOUR-USERNAME.github.io/REPO-NAME/`.
4. For Google sign-in on the live site, add a repository secret named `VITE_GOOGLE_CLIENT_ID` under **Settings → Secrets and variables → Actions**, then re-run the workflow.

`vite.config.js` uses `base: "./"`, so the build works from any repository name.

## Project structure

```
├── index.html
├── vite.config.js
├── package.json
├── .env.example
├── .github/workflows/deploy.yml   # GitHub Pages deployment
└── src/
    ├── main.jsx        # entry point
    ├── App.jsx         # layout, routing, home, modules, about, footer
    ├── Test.jsx        # mock test engine and results
    ├── Progress.jsx    # history, streak, chart, weak topics
    ├── Lab.jsx         # practice lab problems
    ├── Resume.jsx      # résumé builder
    ├── catalog.js      # all modules, topics, questions, company mocks
    ├── data.js         # original module content and questions
    ├── api.js          # Promise-based loaders (modules, gallery images)
    ├── images.js       # gallery image array
    ├── auth.js         # email sign-in
    ├── util.js         # storage, formatting, shuffle, toasts
    └── placify.css     # all styles
```

## Routes

| Route                 | Page                      |
| --------------------- | ------------------------- |
| `#/`                  | Home                      |
| `#/modules`           | All modules with search   |
| `#/module/:id`        | Module topics and tests   |
| `#/tests`             | Company and topic tests   |
| `#/test/:id/:topic`   | A test (`topic` is a number, or `all`) |
| `#/lab`               | Practice lab              |
| `#/resume`            | Résumé builder            |
| `#/progress`          | Progress                  |
| `#/about`             | About                     |

## Adding content

Modules live in `src/catalog.js`. To add a module, add an entry to the `MODS` array:

```js
N(
  "module-id",          // used in the URL
  "Module Title",
  "🧪",                 // icon
  "Coding",             // track: Aptitude | Coding | Core CS | Career
  "Short description.",
  ["Topic one", "Topic two"],
  [
    // [question, [options], index of the correct option (starting at 0)]
    ["What is 2 + 2?", ["3", "4", "5", "6"], 1],
  ]
),
```

Each module's mock test uses its questions, so more questions give longer and better tests. Coding problems for the practice lab are listed at the top of `src/Lab.jsx`.

## Where data is stored

There is no backend, so everything is kept in the visitor's browser (`localStorage`): test history, in-progress tests, solved problems, résumé details, the study-plan profile and sign-in state. Clearing browser data clears them, and they don't carry over between devices.

## Roadmap

- Larger question banks and a short lesson for every topic
- Real backend accounts with synced progress and a leaderboard
- Running code inside the practice lab
- Light theme

## Credits

Created by **Team Code Craft**.
