# AI-Powered Test Case Generator

A React + Express application that generates structured QA test cases from user stories using Google's Gemini API.

## Features
- Positive, negative, boundary, and edge-case test generation
- Test case ID, title, priority, preconditions, steps, data, expected result
- Server-side input and response validation, duplicate-title removal
- Automatic retries for transient API errors
- Scenario statistics and CSV/JSON export
- Playwright UI/API tests with mocked AI responses in CI

## Stack
React, JavaScript, Node.js, Express, Gemini API, Playwright, GitHub Actions.

## Local setup
1. Install Node.js 22+.
2. Run `npm install` in the root, `frontend`, and `backend` folders.
3. Create `backend/.env` containing `GEMINI_API_KEY=YOUR_KEY` (optionally `GEMINI_MODEL=YOUR_AVAILABLE_MODEL`).
4. Start backend: `npm run dev --prefix backend`.
5. Start frontend: `npm run dev --prefix frontend`.
6. Visit http://localhost:5173.

## Tests
- `npx playwright install chromium`
- `npx playwright test --project=chromium`
- `npx playwright show-report`

Playwright tests mock AI responses so CI does not require an API key. The live Gemini generation flow should be checked manually using a valid key.

## Notes
Generated test cases require human review. Deduplication is based on normalized titles, not semantic similarity. Coverage counts describe output categories, not complete requirement coverage. Never commit `.env` or API keys.
