# fangluwe-arcade

The SvelteKit frontend for Carmen's Arcade: 2048, a mini crossword, Battleship, and
**live Liar's Dice for 3 to 6 players**. Game rules and the socket message types come from
the published package [`@fangluw/arcade-core`](https://www.npmjs.com/package/@fangluw/arcade-core),
shared with the API.

## Run it locally

Start the API first (in `fangluwe-arcade-api`: `npm run dev`, port 3000), then:

```bash
cp .env.example .env   # API_URL=http://localhost:3000
npm install
npm run dev            # http://localhost:5173
```

| Variable     | What it's for                                                            |
| ------------ | ------------------------------------------------------------------------ |
| `API_URL`    | Where SvelteKit's server reaches the API                                 |
| `SOCKET_URL` | Optional. Where the browser opens its socket. Defaults to `API_URL` with `ws://` (`wss://` for https) and `/ws` |

Restart the dev server after editing `.env`.

## TypeScript

Everything is TypeScript: every module is `.ts`, every component uses `<script lang="ts">`,
and SvelteKit's options live in `vite.config.ts` (so there is no `svelte.config.js`).
`strict` is on, `allowJs` is off, and there is no `any`. The socket message types
(`ClientMessage`, `ServerMessage`) and the game types are imported from
`@fangluw/arcade-core`, never redefined.

```bash
npm run typecheck   # tsc --noEmit
npm run check       # svelte-check, which also checks inside .svelte files
```

## How live games work

- `src/routes/ticket/+server.ts`: the browser asks here for a socket ticket. SvelteKit
  forwards the login cookie to the API and passes back a ticket that expires in 30 seconds.
- `src/lib/socket.svelte.ts`: the one place the socket lives. It fetches a fresh ticket,
  connects, sends the ticket as its first message, keeps the latest game in `live`, and
  reconnects 2 seconds after a drop. Pages read `live` and send moves with `send`.
- `src/routes/games/liars-dice/[id]`: a room. The first view loads over HTTP; after that
  every update comes over the socket. Buttons only send moves; the page changes when the
  API answers.

Rooms live at `/games/liars-dice/{id}`. Share the link (or the id as a code): opening it
while the room is waiting takes a seat. Once the game starts, anyone else gets a 409 page.

## Accessibility

Everything is playable with the keyboard (the face picker is a radio group, so arrow keys
move between faces). Dice are drawn with pips and have text alternatives; in a reveal,
dice that counted are solid and the rest are dashed outlines, so color isn't the only cue.
Presence and turns are shown as text ("Online", "Away", "Turn"), and game updates are
announced through live regions.

## Deploying to Render

Create a Web Service with build command `npm install && npm run build` and start command
`npm start`. Set `API_URL` to the API's Render address (for example
`https://fangluwe-arcade-api.onrender.com`); the socket address follows from it.
