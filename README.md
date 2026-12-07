# CloudSprint

Local-first AWS Solutions Architect Associate (SAA-C03) practice with adaptive reviews, five timed mock forms, full attempt history, and visual explanations of architectural trade-offs.

## Start locally

On Windows, double-click **Start CloudSprint.cmd**. It starts the local server and opens your browser. Keep its window open while studying; press Ctrl+C to stop it. If CloudSprint is already running on the same port, the launcher reuses it.

Alternatively, run:

```sh
npm start
```

Open **http://127.0.0.1:4173**. Node.js 20 or later is required. Runtime dependencies, account registration, build steps, external fonts, and cloud hosting are unnecessary. Questions and progress work without internet after the local server starts; external documentation links require a connection. Use `npm run launch` for the browser-opening launcher on other supported desktop systems.

The server listens only on loopback. A different port can be selected with the PORT environment variable. Keep using the same hostname and port: browser progress belongs to that origin. Local and formerly hosted copies do not automatically share browser data.

## Study features

- **Adaptive practice:** balances due reviews, weak domains, and unseen topic-practice questions. Random selection remains available.
- **Spaced retention:** mistakes and revealed solutions return sooner. Three unaided correct results at least a day apart establish retention. Same-day repetitions do not advance the streak. Suggested successful-review intervals grow from one day to three, seven, fourteen, and thirty days.
- **Constraint-based questions:** 65 decision families, each with five cases, provide 325 distinct scenario stems. Requirements change which plausible alternative wins. Every form contains 20 security, 17 resilience, 15 performance, and 13 cost questions.
- **Five full mocks:** 65 questions and a fixed 130-minute deadline. Rules acceptance, flags, navigation, automatic expiry, reload recovery, and hidden solutions during an attempt are retained.
- **Full attempt history:** every new completed practice, sprint, and mock keeps an immutable snapshot of its original questions, shuffled option order, selected answers, flags, and explanations. Open earlier attempts from Your progress and filter by form.
- **Visual reviews:** conceptual architecture/decision flows, alternative comparisons, explicit accepted limitations, option explanations, and supporting AWS references appear after revealing practice solutions or submitting mocks.
- **Local progress:** bookmarks, study state, full attempt export, and reset. No accounts, telemetry, paid API calls, or cross-device sync are involved.

## What the scores and forms mean

The five forms share decision families and alternatives. Mock 1 also supplies the 65-question topic-practice pool; later forms change constraints. They are related study exercises, not independent pass predictions. Expanding all mock cases into ordinary practice would expose later form content, so normal adaptive sessions continue to use the topic-practice pool. Missed and bookmarked mock questions can still be practiced explicitly.

All 65 questions count toward raw practice accuracy. The real exam uses scaled scoring and includes unscored questions; the application's 80% study goal does not reproduce AWS's passing score. Check the [official exam guide](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html) for current exam requirements.

These are original AI-assisted practice questions, not official, recalled, or independently expert-validated AWS exam content. Every option has a legitimate intended use and a stated limitation, but documentation-backed authorship and software tests are not a guarantee of answer quality. See [CONTENT_REVIEW.md](CONTENT_REVIEW.md) for review evidence, limitations, and correction criteria. Report ambiguities using the visible question ID and the GitHub question-quality issue template.

## Existing progress and storage

The existing localStorage workspace key is preserved. Surviving latest practice/mock snapshots migrate into the full archive. Earlier records whose complete answers had already been replaced remain clearly marked Summary only; missing answers cannot be reconstructed. Revised questions have new IDs so results from the old bank are not treated as mastery of the new material.

Full attempts use IndexedDB, with a separate localStorage fallback if IndexedDB is unavailable. Archive failures are reported instead of silently claiming a review was saved. Storage remains subject to browser quota, private-mode restrictions, clearing site data, and device loss. Export progress for a record; export includes all available archived attempts. Reset clears both the workspace and archive. JSON import is not implemented.

Deadlines use persisted wall-clock time even while the page is closed. Reopening an expired attempt submits it using the original deadline and rejects late answers. This is personal exam discipline, not secure proctoring: developer tools and device-clock changes can alter client state.

## Development and checks

```sh
npm ci
npx playwright install chromium
npm test
npm run test:browser
```

`npm test` covers all 325 cases, each form's allocation, exact-set grading, option shuffling, invalid/late answer rejection, adaptive selection, and spaced retention. Browser checks cover the existing practice and five-mock flows plus archive fidelity, migration, export/reset, storage fallback, assisted-answer handling, visual review, and responsive layouts. Screenshots are written to ignored `artifacts/`.

`npm run check:links` uses Node.js 24's system certificate and proxy support to verify all primary/supporting AWS documentation targets. It checks successful substantive responses, not answer correctness. It is separate from offline software tests and CI.

Edit authored content in `dist/catalog-security.js`, `dist/catalog-resilience.js`, `dist/catalog-performance.js`, and `dist/catalog-cost.js`. `dist/data.js` expands cases, `dist/core.js` handles exam mechanics, `dist/learning.js` schedules reviews, `dist/archive.js` preserves full attempts, and `dist/review-tools.js` renders comparisons. See [CONTRIBUTING.md](CONTRIBUTING.md).

The ready-to-use GitHub Actions configuration is saved as `ci/checks.yml`. CI is not enabled: the current GitHub CLI OAuth authorization lacks the `workflow` scope required to publish `.github/workflows/` files. To enable it, authorize that scope and place the template at `.github/workflows/checks.yml`; it runs unit and Chromium browser checks on pushes and pull requests. The inherited `.openai/hosting.json` is retained for source compatibility; local use does not require Sites hosting or deployment.
