# Ultra Score UDP bridge — HATTRICK 3x3

Implements the supplied Ultra Score Data Out Protocol (General Data, ID 0x01 0x01).
The protocol document specifies UDP broadcast port 2800 and a 27-byte general packet with header FF FE, footer FD FC.

## Run
Terminal 1:
```powershell
npm run dev
```
Terminal 2:
```powershell
npm run udp:bridge
```
Open http://localhost:3000/operator.

The bridge binds 0.0.0.0:2800 and forwards decoded packets to http://127.0.0.1:3000/api/match.
If Next runs on another port, set `$env:HATTRICK_API_URL="http://127.0.0.1:3001"` first.

Keep Ultra Score and HATTRICK PC on the same LAN. Configure Ultra Score Data Out to broadcast to the HATTRICK PC's LAN IP on port 2800. Allow inbound UDP 2800 in Windows Firewall.

Mapped General Data: Team A/B scores, match timer, shot clock, fouls, timeout counts, possession and period. Team A maps to Home; Team B maps to Away. Player, penalty and on-court packets are not yet integrated.

The match timer/shot timer values follow the protocol's tenths-of-second fields. Status flag bit 0 means timing; bit 4 selects match timer. Verify against a live Ultra Score device before event use. No live device test or project build has been run as part of this change.
