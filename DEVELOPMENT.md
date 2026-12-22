# Wildmoor development notes

This file tracks the overhaul: what is done, what is left, and the technical decisions behind it, so the work can be resumed at any point.

## Layout

| Path | Purpose |
| --- | --- |
| `index.html` | Page, styles, CSP. Loads `js/wildmoor.js`. |
| `js/wildmoor.js` | The whole game as one classic script inside a single block. No build step, so GitHub Pages serves it as is. |
| `assets/` | Jersey 10 font (`jersey10.woff2`, SIL OFL) and the title art (`title.webp`). |
| `vendor/` | PeerJS client (MIT) and `ws` for the optional bridge. |
| `relay.cjs` | Optional WebSocket bridge for networks that block WebRTC. `--local` for same-machine testing. |
| `tests/` | Playwright tests that drive the real game. See `tests/README.md`. |

Test hooks live on `window.__wm`. They only read state or run simulation steps when a test calls them.

## Checklist

Legend: [x] done and tested · [~] partly done · [ ] not started

### Phase 1 — Critical fixes
- [x] Collision uses footprints: tree trunks, rock bases, pillar bases (`SHAPE`, `boxHits`)
- [x] Sliding around corners for the hero; enemies sidestep when jammed
- [x] Forests thinned into groves and clearings (~53% fewer trees, ~51% fewer rocks over 100 seeds)
- [x] Wood yield per tree 3 → 4 to keep the economy steady
- [x] Straight obstacle runs (4+) broken up so forests never form accidental walls
- [x] Trails from camp to all major sites, 3 tiles clear
- [x] Clearance around chests, NPCs, ruins, guardian arena
- [x] World validator + automatic repair (reachability, pockets, chest room, arena space)
- [x] Unstuck (pause menu, 25 s cooldown) and automatic settling after load, join and teleport
- [x] Save versioning, migration, validation, two rolling backups, quarantine of unreadable saves
- [x] Export, import, restore backup; confirmation before replacing an island
- [x] Autosave indicator and storage-failure warning
- [x] Non-blocking ground decorations (logs, bushes, mushrooms, blooms, shells)
- [x] Felled trees and broken rocks regrow at dawn away from players

### Phase 2 — Core experience
- [x] Map: zoom (1–4×), drag to pan, keyboard pan, recenter, legend with terrain colours
- [x] Map: location names at zoom ≥ 2, discovered hamlets, shop, treasure marks
- [x] Waypoints with obstacle-aware routes; the HUD arrow follows the route; boat and Black Isle warnings
- [x] Fast travel between unlocked waystones (camp, rescued hamlets, lit ruins, cleared lairs), blocked near enemies
- [x] Map pings at any point (right-click or long-press), teammate arrows at the screen edge
- [x] Enemy flow-field pathfinding around obstacles; jam detection
- [x] Spawns never inside solids, on-screen or next to any party member
- [x] Telegraphs: skeleton lunge wind-up, archer draw, elite ground slams, boss rockfall circles
- [x] New ranged enemy (bone archer) that keeps distance and strafes
- [x] Elite variants (gold marker, 2.6× HP, slam, extra loot and a relic roll)
- [x] Golem King phases at 67% and 34%: faster charges, shockwaves, rockfall and golem adds
- [x] Elemental weaknesses and resistances, shown in the bestiary and on hit
- [x] Co-op: guest reconnect with seat and hero kept for 90 s; up to 6 tries
- [x] Co-op: latency and connection badge; host sees each guest's latency
- [x] Co-op: host permission toggle for guest spending, building and crafting
- [x] Co-op: guests in menus are not attacked (their pose carries a busy flag)
- [x] Settings: effects volume, music volume, night brightness, interface size, message duration

### Phase 3 — Depth
- [x] Eight lore stones per island telling the clans' story; reading all of them grants a relic
- [x] Six campsites per island in cleared glades: rest to heal, discover to unlock fast travel
- [x] Landmarks are placed on reachable ground, included in validation, and walked to in the movement test
- [x] Surplus selling with a confirmation step and a 20 wood / 20 stone reserve for building
- [x] Twelve achievements derived from existing progress (old saves unlock them on load)
- [x] Footprints in snow and sand (off with reduced motion)
- [ ] Bag sorting/filtering, favourites and drag-and-drop (the bag holds tools and gear only, so this was deprioritised)
- [ ] Party storage chest and player-to-player trading (resources are already shared by design)

### Phase 4 — Expansion
- [x] Wandering miniboss: the Moor Warden (a named elite of the local enemy type, 7× HP, crown, wide slams, targeted strikes below half health) walks every third night from level 4. It gives 25 coins and a relic, has an achievement, and is synced to guests.
- [ ] Six new realms (Ashen Caldera, Hollow Depths, Crystal Abyss, Rotting Kingdom, Celestial Isles, Void Dominion) are **not implemented**. The Realms arena mode still has its three original regions (Cinderforge, Sunken Spire, Starless Citadel). This is the largest remaining item.
- [ ] Villages, mines, bandit camps, fishing, wildlife and treasure-map puzzles beyond what the game already had

### Phase 5 — Polish
- [x] Terrain footsteps (water, snow, sand, stone, grass), scaled by the effects volume
- [x] Status badges moved clear of touch controls on phones
- [ ] Keybinding editor
- [ ] Separate combat and boss music per biome (the existing adaptive score already switches for fights and bosses)
- [ ] Weapon trails and death animations beyond the current bursts

## Test results (latest run)

| Test | Result |
| --- | --- |
| `worldgen.test.cjs 100` | 100/100 islands valid after repair; trees −52.7%, rocks −51.1%; ~58 ms per island. The original generator left walled-off pockets on all 100. |
| `movement.test.cjs 10` | 490/490 walks from camp to every important place, lore stone and campsite succeed with real input and collision |
| `combat.test.cjs 8` | Enemies close in around forest on every island; none end inside solid tiles |
| `save-compat.test.cjs` | A save written by the original release loads with progress intact; a corrupt save is kept; a backup restores |
| `smoke.test.cjs` | Desktop and iPhone 13 layouts, settings, map routing; no page errors |
| `coop.test.cjs` | Two browser contexts through the local bridge: join, movement sync, latency, reconnect to the same seat and position, permissions |
| Performance | 60 fps idle, p95 frame 16.8 ms (same as the original build); enemy simulation 0.14 ms per frame with 38 enemies |

Not covered by automation: real WebRTC through `0.peerjs.com` across two networks (the sandbox cannot reach it), Safari and Firefox, and physical phones.

## Technical decisions

- **No build step.** The game stays one classic script so GitHub Pages and `file://` work without tooling. Splitting into ES modules would change the block scoping the code relies on. The inline script was moved to `js/wildmoor.js` so the CSP can use `script-src 'self'` without a hash.
- **World shaping runs after placement.** `shapeWorld()` runs after `setupRealm()` and only opens ground. Chest indices, sites and buildings keep their meaning, so old saves load into a better island with no generation-version flag.
- **Validation is a flood fill.** Walking reach is a BFS over `walkTile`. Repairs use Dijkstra with costs (open 1, tree/rock 3, hard rock 12) so they cut the cheapest path.
- **Collision footprints.** `SHAPE[tile]=[x0,y0,x1,y1]` inside the 16 px tile. `solid()` and `canWalk()` both go through `boxHits()`.
- **Enemy pathing.** One BFS flow field (45×45 tiles) per hero, cached per tile and refreshed every 1.5 s. Mobs read the lowest neighbour. Flying mobs and short range (<30 px) steer directly.
- **Saves.** `SAVE_V=2`. `migrateSave()` validates and fills defaults. Backups rotate every two minutes and before risky actions. Unreadable saves are copied to `wildmoor.save.v1.unreadable-<time>` and never deleted.
- **Co-op reconnect.** Each guest sends a random token in `hello`. If a guest drops while the game runs, the host keeps the seat, hero and weapon for 90 s, keyed by that token.

## Known issues

- PeerJS matchmaking needs `0.peerjs.com`. The automated co-op test uses the local bridge (`relay.cjs --local`), not real WebRTC across networks.
- Host migration is not implemented. If the host leaves, guests return to their own saved islands with nothing lost.
- The bag has no drag-and-drop yet.
