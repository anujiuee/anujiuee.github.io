# Anuj Arora - The Request

A static personal portfolio with a scroll-driven career journey, an optional detailed trace, personal projects with real reel previews, engineering-decision notes, authored answers, and direct contact links. Resume and selected-work actions are prominent in the introduction.

## Run

Requires Node.js 20 or later. No application dependencies need installation.

```sh
node scripts/build.mjs
node scripts/serve.mjs
```

Open http://127.0.0.1:4173. The preview server binds only to loopback and serves an explicit list of site assets. Stop it with Ctrl+C. Restart it after changing the server route list in `scripts/serve.mjs`, so newly added assets are served. Deploy the contents of `dist/` to any static host; relative asset URLs support subdirectory hosting.

## The request journey

The journey opens with a connected logo route from IIT Roorkee through the four employers. Hovering or focusing a stop moves a light along the route; selecting it opens the corresponding chapter. The company labels show the progression through e-commerce, fintech, fitness, and e-commerce. The route uses no idle animation and respects reduced motion. The IIT Roorkee stop has a “Start here” button; there is no visible explanatory heading or paragraph. One request travels through four roles and then reaches the AI triage agent. `scripts/journey-markup.mjs` renders it from `journeyStops` and `agentReplay` in `src/content.mjs`; `src/journey.js` and `src/journey.css` add the motion. There are no animation libraries: the path, packet, counters and FLIP transitions use native browser APIs.

- Scrolling draws an SVG path between stop nodes. A spinning 3D packet (CSS 3D transforms) follows the scroll position along the path, leaving a short trail.
- Each stop activates when the packet arrives: its card swings in from a 3D tilt, only the current node cube spins, its numbers show their final values and its diagram plays. The Wayfair alert illustration turns 150 daily alerts into 15 actionable alerts and has a keyboard-operable Before/After slider.
- Interactions include **Start here**, **Acquire lock** (Cure.fit waitlist race, replayable), **Before/After alerts**, and **Pull evidence** (agent sources orbit the agent in 3D; pulled evidence is reranked by score and the cited recommendation unlocks).
- A sticky status bar tracks the hops; the full career trace starts collapsed, opens for incoming links, and lights up when it enters view. Hero shortcuts select the appropriate reel.
- The scroll loop stops when the packet settles. Node cubes pause outside the journey; agent orbits pause off screen. Reel playback can be paused explicitly, and unmuting preserves that pause.
- Automatic alert replay yields to pointer, keyboard, or slider input. Changes to the system reduced-motion preference update the page, stop replay and ticker motion, and pause videos.
- The agent replay uses an illustrative, clearly labelled incident. It is not a real incident and makes no network calls.
- With reduced motion every stop starts in its final state and interactions apply instantly. Without JavaScript the journey reads as a static list with final values, both sides of belief cards are readable, and evidence citations work as native links. The alert replay controls are hidden in that mode.



Edit `src/content.mjs`, then run the build. Employment dates drive employer span widths on a shared month-based axis. The current role extends to the build month. Projects are untimed: no project start dates, durations, or completion dates have been invented. Their bars group work under an employer and do not represent measured execution timings.

Project spans expose their result in the summary and expand by click or keyboard to show a contextual explanation. Hover also provides a native descriptive tooltip. On phones, the trace changes to a stacked list of employers, dates, and project results. Journey stops show career context and key results. The optional trace holds project-level detail. The hero keeps the user’s selected copy without adding a numerical proof line.

Figures and experience descriptions come from the user-supplied resume; they are resume-reported claims, not independently audited outcomes. Confirmation of the past-employer figures is pending before public release. Preserve approximate markers where the resume uses them and keep team outcomes attributed to the described work.

`src/styles.css` controls the graphite, amber, and teal design and print layout. `src/app.js` adds optional active chapter tracking and clipboard support. The complete reading experience and native disclosures work without JavaScript.

“Ask Anuj” uses authored answers presented alongside illustrated lookup expressions. These are explicitly labeled and do not execute a live agent or simulate network tool calls.

## Brand marks

IIT Roorkee and the four employers use assets downloaded from official organization sites. `brandMarks` in `src/content.mjs` records each local filename and the exact download URL. The IIT mark is resized to 128px high (13,140 bytes); its colors and proportions are preserved. The Paytm Money icon uses a dark badge because the official artwork includes white shapes. All five prepared files are copied unchanged into `dist/assets/logos/`; the website makes no runtime requests to the organizations' servers.

The journey uses static logo badges with a subtle current-stop highlight, while the travelling packet remains the animated object. The expanded career trace uses smaller versions of the same marks. Company and institute names remain visible beside the decorative images. Reduced motion disables badge transitions.

Sources retrieved on 2026-11-28:

| Mark | Official source page |
| --- | --- |
| IIT Roorkee | https://cec.iitr.ac.in/ |
| Target | https://corporate.target.com/press |
| Paytm Money | https://www.paytmmoney.com/ |
| Cure.fit | https://blog.cult.fit/posts/curefit-logo-how-curefit-logo-is-made-with-connection-to-the-da-vinci-classic |
| Wayfair | https://www.aboutwayfair.com/ |

The IIT source URL ends in `.png`, but the server delivers WebP bytes; the local filename and HTTP content type use WebP. Original colors and proportions are preserved, with a white badge background for legibility.

## Project profile icons

The two video-project cards use their actual Instagram profile images, downloaded unchanged on 2026-11-28 and stored in `src/assets/project-icons/`:

- Tech for Everyday: https://www.instagram.com/tech.foreveryday/
- News for Everyday: https://www.instagram.com/news.foreverday/

The icons are decorative and are copied into `dist/assets/project-icons/` by the build. Profile pages are recorded as provenance in each project's `icon.source`; expiring CDN URLs are not used by the website. YouTube and Instagram links are omitted from the project cards and reel previews. “Watch full reel” links open complete local MP4s, copied from the published project masters; full videos are requested only when opened. The preview server streams files and supports byte ranges for seeking.

## Personal content

The engineering-decision foldout is rendered from `agentDecisions` in `src/content.mjs`. The published Hindi Delhi AQI explainer is selectable alongside the English reels, including from the opening shortcut. The NewsStudio phone showcases the published 29 November and 2 December Hindi bulletins, newest first. The hiking copy is a short personal introduction, pending a specific memory from the user. The site case study uses the supplied engineering notes; resume downloads preserve the latest user-provided PDF without rewriting its content.

## Original resume

`src/assets/anuj-arora-resume.pdf` is an exact copy of the updated `Documents/AnujArora_resume.pdf` supplied on 2026-11-28. The build publishes the same bytes to `dist/assets/anuj-arora-resume.pdf`, and the tests check that both files match. Download links include a version derived from the PDF contents so a replaced resume gets a fresh URL. To update it, replace the source PDF and rebuild. `resume/anuj_resume_web.tex` is an older draft and is not the source of the current download.

## Checks

```sh
node --test test/trace.test.mjs
```

Tests cover month calculations, invalid ranges, current employment, fragment targets, authored answers, compact chapters without duplicate metric blocks, project identifiers, omitted project dates, personal profile links, and byte-for-byte preservation of the source PDF, alert cell counts, and evidence-link targets.

Browser checks require an installed Playwright package and Chromium browser. With the preview server running:

```sh
node test/browser.mjs /absolute/path/to/playwright/index.mjs /absolute/path/to/chrome
```

These check responsive layouts, mobile date lists, project expansion, keyboard controls, navigation, authored lookup answers, clipboard success and failure, reduced motion, JavaScript-disabled belief stories and citations, live reduced-motion changes, alert slider keyboard input and replay, PDF delivery, and preview-server boundaries. Screenshots are saved under ignored `tmp/screenshots/`. No remote APIs or database integrations are used. Add integration tests if a live assistant or another backend is introduced.

## Hosting

The public site is configured for `https://anujiuee.github.io/`. `.github/workflows/pages.yml` builds from source, runs the unit checks, and publishes `dist/` to GitHub Pages on pushes to `main`. Select **GitHub Actions** as the repository's Pages source. The social preview uses the same public origin.

Deploy only `dist/`. No model API, database, credentials, workplace connectors, or analytics are required. Local output, build artifacts, and temporary authentication configuration are excluded by `.gitignore`.
