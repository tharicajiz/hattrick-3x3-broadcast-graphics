# HATTRICK 3x3 Graphics Engine

Offline-first 3x3 tournament operations and broadcast graphics.

## Requirements
- Node.js 22.13+ (Node 24 LTS recommended; uses built-in `node:sqlite`)
- npm

## Run locally
```powershell
npm install
npm run dev
```

Open:
- Dashboard: http://localhost:3000
- Operator console: http://localhost:3000/operator
- Transparent scorebug: http://localhost:3000/graphics/scorebug

## Persistent database
The app creates `data/hattrick-3x3.sqlite` automatically. Set `HATTRICK_DB_PATH` to choose another location. SQLite WAL mode is enabled. Live match state survives refreshes and application restarts.

## Ultra Score UDP
```powershell
npm run udp:bridge
```
The bridge listens on UDP 2800 and forwards decoded Ultra Score packets to `/api/match`. Configure Ultra Score Data Out to the HATTRICK PC LAN IP and port 2800.

## FIBA Statistics Client ingestion
Configure the FIBA receiver/agent to POST its existing message envelope to `http://127.0.0.1:3000/api/fiba-feed`. Set the same `FIBA_AGENT_API_KEY` in the HATTRICK app environment and the agent's `X-Agent-API-Key` header.

The endpoint stores each original JSON message in SQLite, deduplicates identical messages, and maintains the latest snapshot per match and feed type. Check receiver/database status with GET `/api/fiba-feed`. Existing envelope fields `message`, `matchId`, and `receivedAtUtc` are accepted without rewriting the FIBA message.

## Clock configuration
Default game clock: 10:10. Shot clock: 12 seconds. Incoming Ultra Score clock remains authoritative during a live match.

## Implementation status
The first persistence layer includes durable live match state and raw FIBA JSON ingestion. Tournament setup migration, normalized FIBA player/team statistics, fixture generation, automatic standings/results, and end-to-end live-device validation are still required before live-event deployment.
