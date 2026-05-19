# Assessly - Online Assessment Platform

A Vite + React + TypeScript + MUI implementation of a two-role online assessment platform. Admins can import questions, create tests, and inspect pass/fail metrics. Participants can view assigned tests, attempt timed assessments, and review detailed results.

## Setup

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173/`.

Useful checks:

```bash
npm run lint
npm run build
```

## Demo Login

- Admin: choose `Admin`, then sign in.
- Participant: choose `Participant`, then choose `Priya Sharma`, `Rahul Mehta`, or `Neha Singh`.
- Sessions expire after 15 minutes through a mock token TTL.

## Project Structure

```text
src/
  app/                 App shell, theme, route frame
  features/auth/       Mock login, TTL session, role guard
  features/admin/      Dashboard, CSV upload, test builder
  features/participant Test listing, timed test, result page
  shared/              Types, seed data, storage, hooks, sanitizer
  workers/             CSV parser Web Worker
public/
  sample-questions.csv
docs/
  solution-diagram.mmd
  lighthouse/
```

## Architecture Decisions

- The app uses localStorage as a mock backend so the role flows are fully testable without a server.
- Routes are split with `React.lazy` and `Suspense`; each role page is loaded only when needed.
- CSV parsing runs in `src/workers/csvParser.worker.ts` with Papa Parse, then rows are sanitized before entering the question pool.
- Domain state is centralized in `src/shared/storage.ts`, keeping UI components small and focused.
- MUI is used for accessible primitives, consistent focus behavior, semantic tables, cards, chips, and form controls.

## Solution Diagram

```mermaid
flowchart LR
  User["Admin / Participant"] --> Router["React Router protected routes"]
  Router --> Auth["Mock auth provider with token TTL"]
  Router --> Admin["Admin workspace"]
  Router --> Participant["Participant workspace"]
  Admin --> Upload["CSV upload preview"]
  Upload --> Worker["Papa Parse Web Worker"]
  Worker --> Sanitize["Plain-text sanitizer"]
  Sanitize --> Questions["Question pool in localStorage"]
  Admin --> Builder["Test builder"]
  Builder --> Tests["Tests in localStorage"]
  Participant --> Listing["Assigned test listing"]
  Participant --> Taking["Timed test screen"]
  Taking --> Submissions["Submissions in localStorage"]
  Participant --> Results["Result and share page"]
  Results --> Submissions
  Results --> Questions
```

The standalone diagram source is also in `docs/solution-diagram.mmd`.

## NFR Coverage

- Performance: route-level code splitting, worker-based CSV parsing, skeleton loaders on listing/result screens, and production build chunks verified with `npm run build`.
- Security: component-level role guards, TTL session expiry, CSP meta tag in `index.html`, CSV content sanitization, and no `dangerouslySetInnerHTML`.
- Accessibility: semantic landmarks, visible focus rings, MUI form controls, keyboard-friendly radio choices, question navigation, `aria-live` timer updates, and `role="alert"` errors.
- SEO: every page calls `useDocumentMeta`; result/share pages also set Open Graph title, description, type, and URL.

## Assignment Assets

- Sample CSV: `public/sample-questions.csv`
- Result page screenshot: `docs/lighthouse/result-page.png`
- Test-taking page screenshot: `docs/lighthouse/test-taking-page.png`

For a formal Lighthouse submission, open Chrome DevTools Lighthouse on:

- `http://127.0.0.1:5173/participant/tests/test-frontend-core/take`
- the generated `/participant/results/:submissionId` page after submitting a test

Use a participant with a pending test, such as `Rahul Mehta`, before auditing the test-taking page.
