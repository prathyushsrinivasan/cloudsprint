# CloudSprint

A quiz-first AWS Solutions Architect Associate (SAA-C03) practice app with five full mock tests and 325 independently authored questions. The original 65-question bank also supports quizzes across eight topics.

## Run locally

Run `npm start`, then visit http://127.0.0.1:4173. The deployed application is buildless: `dist/` contains all runtime files and has no JavaScript dependency requirements.

## Features

- Topic quizzes with both single-answer and multiple-answer questions in every topic.
- Untimed practice, configurable timed sprints, and five fixed 65-question / 130-minute mock tests with no questions repeated between forms.
- Strict mock rules: accept the rules before starting; no pause, discard, practice pages, or solutions during an attempt. Reloading automatically returns to the same attempt and deadline. Submit early with confirmation or let the deadline submit automatically.
- Free question navigation, answer changes, flags, and bookmarks during exams; explanations unlock only after submission.
- Latest results and reviews per mock, attempt counts, best scores, and domain-level results. The 80% practice goal is a study target, not an AWS passing score.
- Exact-set grading for multiple responses, with unanswered questions counted as incorrect.
- Solutions explain every option and annotate decisive clues in green, potential distractions in yellow, and incidental context in red.
- Bookmarks, question flags, missed-question practice, local progress, and JSON progress export.
- Fixed-deadline timers persist through navigation and reload; expiration submits the session.
- Researched external resources with exam scope and free-access limits.

## Content and scoring

The questions are original practice content, not AWS questions or recalled exam content. Each question links to supporting AWS documentation. Every mock contains 20 security, 17 resilience, 15 performance, and 13 cost-domain questions, approximating the official 30% / 26% / 24% / 20% blueprint. Mock 1 uses the original topic practice bank; mocks 2–5 add 260 distinct scenarios. Sets are fixed while questions and answer choices shuffle per attempt.

All 65 questions count toward raw practice accuracy. The real exam has 50 scored and 15 unscored questions, and uses scaled scoring with a minimum passing score of 720. CloudSprint does not recreate that scaled score or predict a pass. Verify current requirements in the [official SAA-C03 exam guide](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html).

Edit `dist/data.js` for the original bank and `dist/mock-exams.js` for mock forms. `dist/core.js` contains grading, annotation parsing, option randomization, guarded answer writes, and timer logic. `dist/app.js` handles the interface and browser-local state. Completed mock reviews remain available independently of the latest practice session. Open tabs share saved state; progress does not sync between devices.

Timers use persisted wall-clock deadlines, including while the page is closed. A closed page cannot execute submission code; reopening immediately finalizes an expired attempt using its original deadline and rejects late answers. Strict mode is browser-based exam discipline, not remote proctoring or a secure assessment environment: a user controlling developer tools, local storage, or the device clock can alter client data. Take mocks in one tab without outside resources.

## Verification

Run `npm install` once for development checks. `npm test` validates all 325 questions, disjoint forms, each blueprint, exact-set grading, safe option shuffling, unanswered scoring, deadline persistence, and rejection of late or invalid answers. `npm run test:browser` exercises practice, all five mocks, rule acceptance, strict navigation, saved answers, reloads, early submission and cancellation, expiry, per-form reviews, two-tab synchronization, and responsive layouts using Playwright. Install a compatible Chromium browser with `npx playwright install chromium` if none is available locally. Browser screenshots are written to ignored `artifacts/`.

Hosting is configured in `.openai/hosting.json`. Runtime assets are in `dist/`; development dependencies and test artifacts are not deployed.
