# HATTRICK 3x3 Graphics Engine — Starter 0.1.0

A separate Next.js starter for a 3x3 basketball operator console and transparent HTML scorebug for vMix GT / browser input.

## Requirements
- Node.js 20.9+ (Node 22 LTS recommended)
- npm

## Run locally
```bash
npm install
npm run dev
```
Open:
- Operator console: http://localhost:3000
- Transparent scorebug: http://localhost:3000/graphics/scorebug
- Match API: http://localhost:3000/api/match

## vMix setup
1. Run the app on the production graphics PC.
2. Add a vMix **Web Browser** input pointing to `http://127.0.0.1:3000/graphics/scorebug`.
3. Set the browser input to 1920x1080.
4. Keep the page background transparent; use the browser input's alpha/transparent background support as configured in vMix.
5. Keep the operator console open separately at `http://127.0.0.1:3000`.

## Current scope
- Editable event, match number, period, team names and short names
- Manual +1 / +2 scoring and score undo
- Team foul and timeout counters
- 10-minute game clock and 12-second shot clock controls
- Possession indicator and match status
- Separate transparent scorebug route
- REST endpoint: `GET /api/match`, `POST /api/match`

## Important prototype notes
- This first build uses process-memory match state. It is suitable for a single local development instance, but state resets when the server restarts and is not yet production-safe across multiple server workers.
- The timer values are calculated in the browser from server timestamps. Production clock hardening, persistence, event log, WebSocket transport, player fouls, free throws, substitutions, overtime and FIBA rule validation are next milestones.
- The shot clock `RESET 2` button is a manual operator shortcut; use it only when the applicable competition rules call for a 2-second reset.
- Confirm current FIBA 3x3 competition regulations before tournament deployment. This is a graphics/software prototype, not a certified scoring system.
