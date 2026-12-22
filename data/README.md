# Game data

The workshop loads a file-based catalogue and media indexes. The build embeds them in the offline HTML. There is no separate database server to install or migrate.

| File | Contents |
| --- | --- |
| [Ashfall-catalogue.json](Ashfall-catalogue.json) | 24 exterior parts, 9 internal models, 12 core option records, 8 presets, 6 archive entries, story and reference material |
| [cards.json](cards.json) | 33 WebP picker images, keyed by model ID and stored as data URLs |
| [takes.json](takes.json) and [takes/](takes/) | Caption times, playback metadata and 39 stereo recordings from the supplied source |
| [motion/index.json](../motion/index.json) and [motion/](../motion/) | Clip IDs, display names, frame counts, contact timing and the seven BVHs |

## Relationships

- `shellParts` contains the six exterior slots. `internals` contains the physical lens, kyber and cell models. These 33 IDs link the cards, generated GLB nodes and saved part selections.
- `coreParts` describes choices for cells, lenses, optional power crystals and emitter inserts. Lens and cell IDs deliberately overlap with `internals`. The physical models add dimensions and fitting information. Power crystals and inserts are settings.
- Each preset maps slots to IDs. If a preset omits `core.kyber` the app uses `spirecut`. Each archive entry points to a preset by `presetId`. Some catalogue fields retain early planning information. The live drill and combat logic are in `src/trial.js` and `src/arena.js`.
- Recording IDs match the WAV filenames without extensions. The audio decoder expects 44.1 kHz stereo 16-bit PCM with a 44-byte header. The motion files use the conventions in [Motion.md](../Motion.md).

Run `npm run check:data` from the repository root to validate the records and media. After changing catalogue records that affect model nodes, run `.venv/bin/python3 rebuild.py --models`. Rebuild with `.venv/bin/python3 rebuild.py` for changes to cards, audio or motion data alone.

## Personal data

The app stores the current layout, named builds, mute state and volume in browser local storage under `ashfall.force.1.`. Build files use the `.ashfall.json` extension. To transfer a design, export and import that file through the player interface. Local imports and personal saves are outside this dataset.
