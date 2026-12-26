# RAG_FE: RAGBOT dashboard

Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4. It talks to [RAG_BE](https://github.com/rivu851/RAG_BE),
which talks to [RAG_AI](https://github.com/rivu851/RAG_AI).

## Run it

Needs Node 24, a running RAG_BE (and RAG_AI for content and chat).

```bash
npm ci
cp .env.example .env.local   # BACKEND_URL, default http://localhost:5000
npm run dev                  # http://localhost:3000
```

Checks: `npm run lint`, `npx tsc --noEmit`, `npm run build`.

## Screens

| Flow | Path |
|---|---|
| Public landing page | `/` |
| Sign in, create account | `/login`, `/register` |
| Guided setup, one step per screen | `/setup/workspace` → assistant → knowledge → try it |
| Assistants | `/w/{workspace}` |
| One assistant: content, test chat, settings | `/w/{workspace}/a/{assistant}/…` |
| Team and workspace settings (owner, admin) | `/w/{workspace}/members`, `/settings` |

## How it connects

* The browser only calls this app. `src/app/api/v1/[...path]/route.ts` forwards to the backend, so no CORS is needed for
  the API and streamed answers pass straight through.
* The access token is kept in memory; the refresh token is the backend's httpOnly cookie. Refreshes never overlap
  (`src/lib/api.ts`), because the backend treats a reused refresh token as theft.
* File uploads go from the browser straight to object storage, so the **bucket's CORS rules must allow `PUT` with
  `Content-Type` from this app's address**.

## Deploying

* The backend limits requests per client address. Behind this proxy, set `TRUST_PROXY` on the backend to match the
  number of proxies, or every user shares one limit.
* The backend's default of 100 requests per 15 minutes is low for a dashboard: raise `RATE_LIMIT_MAX_REQUESTS`
  (for example 1000).
* Behind HTTPS in production: the refresh cookie is `Secure`.

## Not built yet

Website widget, unanswered-question review, agent runs and approvals, billing, password reset.
