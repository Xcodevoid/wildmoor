# Automated tests

The tests drive the real game in headless Chromium through Playwright. Serve the repository first:

```sh
python3 -m http.server 8123
```

Then, from the repository root (Playwright must be installed, for example with `npm i -D playwright`):

| Test | What it checks |
| --- | --- |
| `node tests/worldgen.test.cjs 100` | Generates 100 islands, validates reachability of every important place, chest room, arena space and walled-off pockets. Reports tree and rock reduction. |
| `node tests/movement.test.cjs 10` | Walks the hero from camp to every important place with keyboard-style input and the real collision code. |
| `node tests/save-compat.test.cjs OLD NEW` | Writes a save with the original release (serve commit `44cc54b` on another port), loads it in the current build, and checks corrupt saves are kept and backups restore. |
| `node tests/smoke.test.cjs` | Title, play, menus, map, desktop and phone layouts, console errors. |
| `node tests/coop.test.cjs` | Two browser contexts host and join an online island through the bundled relay in `--local` mode. |

Each script exits with a non-zero status on failure.
