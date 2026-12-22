# Mergio snapshot: Chat E2EE

This is a **frozen copy** of [muke1908/chat-e2ee](https://github.com/muke1908/chat-e2ee)
at commit `4f809ad`, used for the Mergio **JavaScript / TypeScript · Chat track, Level 1**.
It is Apache-2.0 licensed: the original `LICENSE`, history and copyright stay in place.
Mergio is not affiliated with the original project.

## What Mergio changed

| Change | Why |
| --- | --- |
| Screen tests in `client/tests/`, `vitest.config.ts`, and `npm run test:client` | The React app had no tests of its own |
| `vitest`, `jsdom` and Testing Library added to `package.json` and `package-lock.json` | The tools those tests need |
| `jest.config.js` skips `client/tests/` | Jest runs the backend and SDK tests, Vitest runs the screen tests |
| `.github/workflows/mergio-check.yml` replaces the three original workflows | One simple check on every PR; the copy never publishes anything |

Nothing in `client/src/`, `backend/` or `service/` was changed. Known bugs were left in on
purpose: they are Mergio tasks.

## Run it

Needs Node.js 22 or newer. No database: without `MONGO_URI`, rooms are kept in memory.

```bash
npm ci
npm run test:client     # the screen tests. Starting state: 9 passed
npm test                # the backend and SDK tests (one fails now and then: run it again)
npm run dev             # the app at http://localhost:5173, its server at port 3001
```

When the server starts it prints a long `MONGO DB ERROR! Using in-memory DB`. That is fine: it
means there is no database, and your rooms disappear when you stop the server.

To chat with yourself, open the invite link in a second browser window.

Open the task on Mergio and do the tasks one at a time.
