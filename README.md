# Wildmoor · The Lost Kingdom

[Play Wildmoor](https://xcodevoid.github.io/wildmoor/)

## Bring a friend to your island

1. Open **Play Online** on the title screen or pause menu. Choose a name and select **Host my island** or **Host a new island**.
2. Use **Copy invite** to share a link privately. Friends can also enter the ten-character code in **Play Online**. Pick **Join island** on each guest device.
3. Select **Start adventure**. Up to four players can roam independently, even in different regions. Late arrivals can join an unlocked party.
4. Use **Party** to mark your location with **Rally here**. A downed ally can be revived by standing close for two seconds. The host can lock the party, remove a guest or end the session.

The world keeps running while you use menus, but enemies ignore a player who has a menu open. Keep the host browser awake and in the foreground.

If a guest's connection drops, the game reconnects by itself (up to six tries). The host keeps that guest's seat, hero and position for 90 seconds. The badge in the corner shows latency, or *Reconnecting…* / *Host not responding*. A host disconnect still ends the session: guests return to their own islands with nothing lost. Reopen the island to create a new invitation.

The host can switch **Guests may spend** off in **Party** to stop guests buying, building, crafting or selling with the shared purse.

Everyone uses the same supplies, coins, equipment unlocks, village, companions, quests and guardian progress. Each player has their own position, health, selected weapon, tool, camera and waypoint. The host's browser saves the island locally. Guests keep their own solo saves. A downloaded file and the hosted site can have different saves.

## Controls

| Action | Keyboard |
| --- | --- |
| Move | WASD or arrow keys |
| Attack or use a tool | Hold Space or click |
| Weapon, axe, pickaxe | 1, 2, 3 |
| Interact | E |
| Inventory | I |
| Kingdom, build, forge | G, B, C |
| Armory, allies | R, V |
| Dash, parry, potion | Shift, F, Q |
| Map, journal, pause | M, L, Esc |
| Map: zoom, pan, recenter | + / −, arrow keys or drag, C |

On the map, click to set a waypoint and follow the arrow along the planned route. Right-click (long-press on touch) pings the spot for your party. Fast travel opens once you discover campsites, rescue survivors, restore ruins or clear lairs. If you ever get stuck, choose **Unstuck** in the pause menu.

Touch controls are built in. **Realms** opens separate arena challenges for one player or two people on a keyboard.

## Connections

GitHub Pages serves the files. The game runs entirely in the browsers. No paid services, accounts or API keys are used.

| Piece | What it does | Who runs it |
| --- | --- | --- |
| GitHub Pages | Serves `index.html`, `js/`, `assets/`, `vendor/` | GitHub, free |
| PeerJS matchmaking (`0.peerjs.com`) | Introduces the host and guests so their browsers can open a direct WebRTC data channel. Game traffic then flows peer to peer. | The PeerJS project's free public server |
| STUN (through PeerJS defaults) | Lets browsers on different Wi-Fi networks discover how to reach each other | Public STUN servers |
| Optional bridge (`relay.cjs`) | Carries game messages over a WebSocket when a network blocks WebRTC | You, on your own computer, through a free Cloudflare Quick Tunnel |

The devices can be on different networks. The host's browser is the authority for the island. Guests send their moves and actions, and the host sends back the shared state about 15 times per second. Only invite people you trust: participants can see network information and share the island. Do not publish your invitation.

If a connection times out, check that the host tab is active and try another network. Some networks block direct WebRTC. A friend with a computer can run the optional bridge below to route the session through secure WebSockets.

The page's Content Security Policy only allows connections to the PeerJS server, Cloudflare Quick Tunnels and a bridge on `127.0.0.1`.

## Optional bridge for blocked networks

On the host computer, [download the game ZIP](https://github.com/Xcodevoid/wildmoor/archive/refs/heads/main.zip) and unzip it. Install [Node.js](https://nodejs.org/) and [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/).

Double-click **Start Online.command** on Mac or **Start Online.bat** on Windows. The launcher opens a browser after the bridge connects. You can also open a terminal in the extracted folder and run

```sh
node relay.cjs
```

Open the **full link printed in the terminal** and host an island. Use **Copy invite**. Friends need that whole link for a bridge session. A room code alone on the ordinary home page uses direct WebRTC. Leave the terminal running, then press Control+C to close the bridge.

The bridge listens on loopback port 8791 and launches a temporary [Cloudflare Quick Tunnel](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/). Anyone who gets the tunnel URL can reach the relay. Only game traffic is handled. Cloudflare carries session messages. This optional fallback is for temporary testing and has no uptime guarantee.

## Saves

The game autosaves to the browser's local storage. A *Saved* badge appears briefly. *Not saving* means the browser refused storage (for example, private mode with storage disabled).

- Two rolling backups are kept. If the main save is damaged, the newest good backup loads, and the damaged copy is kept aside rather than deleted.
- **Settings → Save data** exports the save as a file, imports one (with a confirmation), or restores the backup.
- Saves from earlier versions load and are upgraded automatically.

## Files

- `index.html` holds the page, styles and Content Security Policy.
- `js/wildmoor.js` holds the game: world generation, artwork, audio synthesis, interface and online simulation. There is no build step.
- `assets/` holds the Jersey 10 font (SIL Open Font License, text at the end of `index.html`) and the title art.
- `vendor/` holds PeerJS 1.5.5 and the optional Node bridge's `ws` dependency, with their licences.
- `tests/` holds automated browser tests (Playwright). See `tests/README.md`.
- `DEVELOPMENT.md` holds the development checklist and technical decisions. `CHANGELOG.md` lists changes.

## Deploying

GitHub Pages serves the repository root of the `main` branch. Merge changes into `main`. Pages redeploys within a minute or two. Players' saves stay in their browsers and carry over.
