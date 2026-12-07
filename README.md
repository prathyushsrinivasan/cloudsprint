# CloudSprint

A quiz-first AWS Solutions Architect Associate (SAA-C03) practice app with 65 independently authored questions across eight topics.

## Run locally

Run `npm start`, then visit http://127.0.0.1:4173. The deployed application is buildless: `dist/` contains all runtime files and has no JavaScript dependency requirements.

## Features

- Topic quizzes with both single-answer and multiple-answer questions in every topic.
- Untimed practice, configurable timed sprints, and a 65-question / 130-minute simulator.
- Exact-set grading for multiple responses, with unanswered questions counted as incorrect.
- Solutions explain every option and annotate decisive clues in green, potential distractions in yellow, and incidental context in red.
- Bookmarks, question flags, missed-question practice, local progress, and JSON progress export.
- Fixed-deadline timers persist through navigation and reload; expiration submits the session.
- Researched external resources with exam scope and free-access limits.

## Content and scoring

The questions are original practice content, not AWS questions or recalled exam content. Each question links to supporting AWS documentation. The 65-question bank contains 20 security, 17 resilience, 15 performance, and 13 cost-domain questions. All questions count toward raw practice accuracy. The app does not reproduce AWS scaled scoring or predict an exam pass.

Edit `dist/data.js` to maintain the bank. `dist/core.js` contains grading, annotation parsing, option randomization, and timer logic. `dist/app.js` handles the interface and browser-local state. Progress does not sync between devices. Timed sessions cannot be paused.

## Verification

Run `npm install` once for development checks. `npm test` validates the complete question bank, exact-set grading, option shuffling, unanswered scoring, and timer calculations. `npm run test:browser` exercises the main workflows and responsive layouts using Playwright. Install a compatible Chromium browser with `npx playwright install chromium` if none is available locally. Browser screenshots are written to ignored `artifacts/`.

Hosting is configured in `.openai/hosting.json`. Runtime assets are in `dist/`; development dependencies and test artifacts are not deployed.
