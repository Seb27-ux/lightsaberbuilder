# Ashfall Forms · AI agent guide

This repository contains the private Lightsaber Builder. Maintain the local, offline game and its existing saves. Read [README.md](README.md) for the user journey and [the player guide](docs/USER_GUIDE.md) for controls and expected behaviour.

## Start here

1. Check `git status --short --branch`. Keep the user’s changes intact.
2. Locate the module and data affected by the request in the map below. Edit the source files, then rebuild.
3. Run the relevant tests and manually exercise changed interactions. Report what you verified and any remaining limitations.

### Local setup

Use the repository root. Node 22.12 or later and Python 3 with NumPy are required for the full set of checks. On an existing checkout, reuse the installed dependencies if they match the manifests.

```sh
python3 -m venv .venv
.venv/bin/python3 -m pip install -r requirements.txt
npm ci
.venv/bin/python3 rebuild.py
```

`rebuild.py` runs the model generator if `library.glb` is missing, bundles `src/app.js` with esbuild, and embeds the library, JSON, BVHs, WAVs and JavaScript in `Ashfall-Forms.html`. This file is the browser entry point. Use `open Ashfall-Forms.html` on macOS. An existing external dependency install can be selected with `ASHFALL_MODULES` pointing to its `node_modules` directory for the build.

## Source map

| Area | Start with |
| --- | --- |
| Entry, app state, picker, persistence and export | `src/app.js`, `src/page.html`, `src/bond.js`, `src/export.js` |
| Three.js stage, lights, scenes and props | `src/stage.js`, `src/worlds.js`, `src/furniture.js`, `src/effects.js`, `src/tools.js` |
| Workbench, sockets, parts and finishes | `src/chassis.js`, `src/placement.js`, `src/fitting.js`, `src/palette.js`, `src/finish.js` |
| Meditation, concentration and assembly timing | `src/ritual.js`, `src/concentration.js`, `src/levitate.js` |
| Practice, drill and full-body playback | `src/trial.js`, `src/study.js`, `src/motion.js` |
| First-person and opponent rigs, duel and shooter | `src/fencer.js`, `src/hands.js`, `src/rig.js`, `src/arena.js`, `src/dock.js` |
| Recordings and synthesised effects | `src/takes.js`, `src/sound.js`, `data/takes.json`, `data/takes/` |
| Models, material maps and GLB nodes | `models/assemble.py` and the five model scripts it executes |
| Game records and picker previews | [data/README.md](data/README.md), `src/cards.js` |
| Motion source and validation | `author.cjs`, `verify.cjs`, `motion/`, [Motion.md](Motion.md) |

## Change and test together

```sh
npm test
.venv/bin/python3 rebuild.py
.venv/bin/python3 measure.py
```

- `npm test` runs `check_data.py`, the BVH verifier and the assembly clearance simulation. Run `npm run check:data`, `npm run check:motion` or `npm run check` for a single check. The last command bundles `clearance.js` with a Node canvas shim. The clearance test samples five layouts. It does not render the game.
- After editing geometry or catalogue fields embedded in model nodes, rebuild with `.venv/bin/python3 rebuild.py --models` before `measure.py`. That script reads the generated GLB to check actual sleeve radii. If the procedural texture algorithm changes, update its cache key in `models/assemble.py` so old `.npz` files cannot mask the change.
- `node author.cjs` rewrites all seven tracked BVHs and `motion/index.json`. Use it when intentionally changing the generated curves. Keep externally edited motions intact. Check the diff, run `node verify.cjs` and rebuild. Motion times are seconds, BVH offsets centimetres, scene units millimetres and glTF geometry metres.
- For front-end changes, open the rebuilt file in a WebGL 2 browser with the network disabled. Check the console and use a separate browser profile for testing. The unit checks do not cover input, WebGL rendering, browser storage or audio playback.

### Browser checks by feature

- **Bench and saves** — fit a lens, crystal and cell, close the shell, assemble six sections and ignite. Check undo, JSON export and re-import. Ensure a partially built hilt survives a visit to Practice and Fight.
- **Crystal and assembly** — verify crimson requires the ritual. Try both Focus and Guided, cancel once, then complete an assembly. The order and contact marks in `src/levitate.js` drive the animation and input windows.
- **Combat** — try a deflection and counter in the drill, scrub a motion, save a BVH and return to practice. Check parry, recoil, pause and exit in both fight modes. Watch the hands, planted feet, blade trail and return to guard.
- **Sound** — trigger playback with a user gesture. Check ignition, idle, motion, impact, shutdown and mute. Confirm imported audio stays local.

## Compatibility and privacy

Keep the standalone build self-contained. Preserve stable part IDs, the v2 build JSON schema, v1 migration and the `ashfall.force.1.` browser storage prefix. Coordinate any format change with `migrate` and `valid` in `src/app.js`. Keep `THREE-LICENSE.txt` in the build.

Leave the generated HTML, GLB, JavaScript bundles, texture caches, virtual environments, dependencies and personal save files out of Git. The tracked BVHs, WebP card data and WAVs are build inputs. The project includes private recordings. Keep them in the authorised repository and avoid publishing them to external services.
