# Lightsaber Builder · Ashfall Forms

Build the Fourth Mark on a 3D workbench, assemble it through meditation or take it straight into first-person practice and combat. This private project runs locally in a desktop browser with WebGL 2. The finished game is one self-contained HTML file.

[Player guide](docs/USER_GUIDE.md) · [Game data](data/README.md) · [Motion files](Motion.md) · [AI agent guide](AGENTS.md)

![The Fourth Mark workbench with its lens, kyber crystal and power cell ready to fit](docs/workbench.png)

## Play on your Mac

If you already have **Ashfall-Forms.html**, open it in your browser. You can play offline. Keep that file in the same location to help your browser find its local saves.

If you downloaded this repository, build the game once. You’ll need Git, Python 3 with `venv` and `pip`, and Node.js 22.12 or later with npm. Use a current Python version with a compatible NumPy wheel. The build has been tested using Python 3.9.6 and 3.12.

### 1. Get the source

Clone the project with a GitHub account that has access to this repository.

```sh
git clone git@github.com:Seb27-ux/lightsaberbuilder.git
cd lightsaberbuilder
```

If you used **Code → Download ZIP** on GitHub, extract the ZIP and open Terminal in the folder containing `rebuild.py`. Skip the clone commands.

### 2. Install and build

```sh
python3 -m venv .venv
.venv/bin/python3 -m pip install -r requirements.txt
npm ci
.venv/bin/python3 rebuild.py
open Ashfall-Forms.html
```

Installing dependencies requires internet access. The first build generates the textures and 3D models. Wait for the **Built** message before opening the game. After that, double-click `Ashfall-Forms.html` to play. No game server, database service, account login or API key is needed to play.

## Your first session

| Choose | What to do |
| --- | --- |
| **Begin assembly** | Pick a crystal and a colour. Drag the lens, crystal and cell onto the matching sockets. Select **Fit hilt**, mount the six outer pieces and press **I** to ignite. |
| **Meditate** | In **Focus**, steer the diamond into the ring and tap Space on gold. **Guided** uses a sustained hold. |
| **Practice** | Select a single attack or the **Seven-form drill**. Hold Shift to deflect, release, then click or press Space to counter. Use **Study motion** to slow down and inspect a cut. |
| **Fight** | Pick **Blade duel** or **Crossfire**. Move with WASD, aim with the mouse, hold Shift to guard and press Q to dodge. Esc pauses. |

Choosing crimson starts a three-stage crystal ritual before you can enter the workshop or fights. Practice and Fight can temporarily assemble an unfinished hilt and preserve your bench layout.

![A first-person duel with Veyra on the landing deck](docs/duel.jpg)

## Back up your work

**Save build** stores a copy in your current browser. To move a design, choose **Save build → Build file · JSON**. To restore it, select the build name in the header, then **Open build file**. A GLB export is for viewing the assembled model. The JSON file preserves editable parts and bench placement.

The repository contains the shared [catalogue, presets, images and audio](data/README.md) and [seven editable motions](motion/). Browser saves and personally imported audio stay on your device. Keep the project private, including the supplied sound recordings.

## Updating and troubleshooting

- **Changed source files** — rerun `.venv/bin/python3 rebuild.py`. After changing model geometry or part metadata, use `.venv/bin/python3 rebuild.py --models`. Run `npm ci` again if the lockfile changes.
- **Missing NumPy** — use the Python executable under `.venv/bin` for both installation and rebuilding.
- **Blank scene** — open the generated `Ashfall-Forms.html` in a current browser with WebGL 2 and hardware acceleration enabled. The HTML template in `src/` needs the build step.
- **Missing saves after moving files** — open the previous file in the original browser, export the build JSON and import it into the new copy.

For complete controls, settings, credits and references, see the [player guide](docs/USER_GUIDE.md). For tests and development, see [AGENTS.md](AGENTS.md). The [Three.js licence](THREE-LICENSE.txt) is included.
