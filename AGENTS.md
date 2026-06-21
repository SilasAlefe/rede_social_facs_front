# AGENTS.md

## What this is

Vanilla HTML/CSS/JS front-end for "Fofofacs", a social network. No build system, no package manager, no framework. All UI text and code comments are in Brazilian Portuguese (pt-BR).

## Structure

```
login.html              → entry point (opens first)
cadastro.html           → registration page
tela-principal.html     → main feed (auth required)
models/
  styles/global.css     → shared styles for login + cadastro screens
  styles/telaprincipal.css → styles for the main feed screen (glassmorphism)
  script/Login/scriptLogin.js
  script/Cad/scriptCad.js
  script/Tela-Principal/scriptPrincipal.js
```

## Backend dependency

All JS files call a backend API at `http://localhost:3000`. The app will not function without it. Endpoints:

- `POST /login` — body: `{ name, password }` → returns `{ token }`
- `POST /cadastro` — body: `{}` → returns `{ name, password }`
- `GET /showPosts` — header: `Authorization: Bearer <token>` → returns array of post objects
- `POST /newPost` — header: `Authorization: Bearer <token>`, body: `{ content, imgUrl }`

## Auth flow

Token is stored in `localStorage` under key `"token"`. `tela-principal.html` redirects to `login.html` if no token is found. API calls on the feed use `Bearer` token auth. On 401/500, the token is cleared and user is redirected to login.

## How to run

Open any `.html` file directly in a browser or serve via any static file server. The backend at `localhost:3000` must be running separately (separate repo).

## Gotchas for agents

- CSS is split across two files — `global.css` for auth screens, `telaprincipal.css` for the feed. They are **not** combined; each HTML file imports only what it needs.
- `scriptCad.js` sends an empty `JSON.stringify()` body — the backend generates the user. Do not "fix" this.
- `scriptPrincipal.js` has an XSS risk: post content is injected via template literals into `innerHTML`. If you add new features, avoid injecting raw user data the same way.
- `showposts()` is called both on page load and when clicking the feed nav button — the nav button triggers a redundant refetch.
- The `event.preventDefault()` in `tryLogin()` references `event` as an implicit global (works in browsers but is non-standard). Same pattern in `cadGeneration()`.
- No `.gitignore` exists — consider adding one if adding node_modules or build artifacts.
