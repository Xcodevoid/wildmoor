# Wildmoor · The Lost Kingdom

[Play Wildmoor](https://xcodevoid.github.io/wildmoor/)

## Bring a friend to your island

1. Open **Play Online** on the title screen or pause menu. Choose a name and select **Host my island** or **Host a new island**.
2. Use **Copy invite** to share a link privately. Friends can also enter the ten-character code in **Play Online**. Pick **Join island** on each guest device.
3. Select **Start adventure**. Up to four players can roam independently, even in different regions. Late arrivals can join an unlocked party.
4. Use **Party** to mark your location with **Rally here**. A downed ally can be revived by standing close for two seconds. The host can lock the party, remove a guest or end the session.

The world keeps running while you use menus. Stay near the campfire when taking a break. Keep the host browser awake and in the foreground. A host disconnect ends the session. Reopen the island to create a new invitation.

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

Touch controls are built in. **Realms** opens separate arena challenges for one player or two people on a keyboard.

## Connections

GitHub Pages serves the files. The game runs in the browsers. Online play uses [PeerJS](https://peerjs.com/) for WebRTC connections and its public matchmaking service. The devices can be on different networks. Only invite people you trust. Participants can see network information, share the island state and spend resources. Do not publish your invitation.

If a connection times out, verify the host tab is active and try another network. Some networks block direct WebRTC. A friend with a computer can run the optional bridge below to route the session through secure WebSockets.

## Optional bridge for blocked networks

On the host computer, [download the game ZIP](https://github.com/Xcodevoid/wildmoor/archive/refs/heads/main.zip) and unzip it. Install [Node.js](https://nodejs.org/) and [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/).

Double-click **Start Online.command** on Mac or **Start Online.bat** on Windows. The launcher opens a browser after the bridge connects. You can also open a terminal in the extracted folder and run

```sh
node relay.cjs
```

Open the **full link printed in the terminal** and host an island. Use **Copy invite**. Friends need that whole link for a bridge session. A room code alone on the ordinary home page uses direct WebRTC. Leave the terminal running, then press Control+C to close the bridge.

The bridge listens on loopback port 8791 and launches a temporary [Cloudflare Quick Tunnel](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/). Anyone who gets the tunnel URL can reach the relay. Only game traffic is handled. Cloudflare carries session messages. This optional fallback is for temporary testing and has no uptime guarantee.

## Files

- `index.html` contains the game, artwork, audio synthesis, interface and online simulation.
- `vendor/` includes PeerJS 1.5.5 and the optional Node bridge's ws dependency, with their licenses.
- Jersey 10 is embedded in the game. Its license appears at the end of the HTML file.
