# Contributing

Use Node.js 24 for development checks. The local application itself has no runtime package dependencies and needs Node.js 20 or later.

Run `npm ci`, `npm test`, and `npm run test:browser`. If needed, install Chromium with `npx playwright install chromium`. Network-dependent documentation verification is available through `npm run check:links`; a network failure must be distinguished from a broken reference.

Keep commits focused and include relevant validation in a pull request. The default branch is `main`. Do not commit browser state, exports, personal study history, credentials, or generated screenshots.

Question changes must follow [the content review policy](CONTENT_REVIEW.md). Define families in the four `dist/catalog-*.js` files. Each family needs five authored cases; the case's winning answer may be a single zero-based index or an array of indices. Options contain the proposed design, when it fits, its limitation, and the conceptual flow separated by ` > `. `data.js` assigns stable IDs and expands the cases; `mock-exams.js` assigns one case per family to each form.

Application changes should preserve fixed exam deadlines, hidden solutions during active mocks, exact-set grading, saved attempt fidelity, and migration of existing local progress. New reviews use IndexedDB with a localStorage fallback; workspace summaries retain their existing localStorage key for compatibility.
