"""Validate the files used by rebuild.py without running the renderer."""
from base64 import b64decode
import json
from pathlib import Path
import wave

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"


def read(path):
    def unique(pairs):
        obj = {}
        for key, value in pairs:
            if key in obj:
                raise ValueError(f"{path.name} repeats {key!r}")
            obj[key] = value
        return obj
    return json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=unique)


def require(ok, message):
    if not ok:
        raise ValueError(message)


def index(records, name):
    result = {item["id"]: item for item in records}
    require(len(result) == len(records) > 0, f"Missing or duplicate {name} entries")
    return result


def catalogue():
    db = read(DATA / "Ashfall-catalogue.json")
    shell = index(db["shellParts"], "shell")
    inner = index(db["internals"], "internal")
    core = index(db["coreParts"], "core")
    presets = index(db["presets"], "preset")
    require(not shell.keys() & (inner.keys() | core.keys()), "Duplicate exterior ID")
    for key in inner.keys() & core.keys():
        require(inner[key]["slot"] == core[key]["slot"], f"Core slot mismatch for {key}")

    def matches(parts, key, slot):
        return parts.get(key, {}).get("slot") == slot

    for key, preset in presets.items():
        for slot in ("emitter", "neck", "switch", "chamber", "grip", "pommel"):
            require(matches(shell, preset["shell"][slot], slot), f"{key} has invalid {slot}")
        parts = preset["core"]
        for slot in ("lens", "cell", "insert"):
            require(matches(core, parts[slot], slot), f"{key} has invalid {slot}")
            if slot != "insert":
                require(matches(inner, parts[slot], slot), f"{key} lacks {slot} geometry")
        require(matches(inner, parts.get("kyber", "spirecut"), "kyber"), f"{key} has invalid kyber")
        powers = parts["powers"]
        require(len(set(powers)) == len(powers) <= 2 and all(
            matches(core, part, "power") for part in powers), f"{key} has invalid power crystals")
    for entry in db["archive"]:
        require(entry["presetId"] in presets, f"Unknown preset for {entry['character']}")

    cards = read(DATA / "cards.json")
    missing = (shell.keys() | inner.keys()) ^ cards.keys()
    require(not missing, f"Unmatched picker cards or parts {sorted(missing)}")
    for key, image in cards.items():
        header, encoded = image.split(",", 1)
        require(header == "data:image/webp;base64" and
                b64decode(encoded, validate=True)[8:12] == b"WEBP", f"Invalid card {key}")
    print(f"{len(shell)} exterior parts, {len(inner)} internals, {len(core)} core entries, "
          f"{len(cards)} cards, {len(presets)} presets, {len(db['archive'])} archive entries")


def media():
    takes = read(DATA / "takes.json")
    folder = DATA / "takes"
    require({p.stem for p in folder.glob("*.wav")} == takes.keys(), "Audio files and index differ")
    for key, take in takes.items():
        path = folder / f"{key}.wav"
        # The lightweight decoder in src/takes.js starts reading PCM at byte 44.
        with path.open("rb") as source:
            header = source.read(44)
            require(header[36:40] == b"data", f"Unexpected header in {path.name}")
        with wave.open(str(path), "rb") as wav:
            require(wav.getparams()[:3] == (2, 2, 44100), f"Unexpected format for {key}")
            require(abs(wav.getnframes()/44100 - take["length"]) < .001, f"Duration mismatch for {key}")
            require(path.stat().st_size == 44 + 4*wav.getnframes(), f"Unexpected size for {key}")
    folder = ROOT / "motion"
    moves = read(folder / "index.json")
    require({p.stem for p in folder.glob("*.bvh")} == moves.keys(), "Motion files and index differ")
    for key, clip in moves.items():
        require(clip["id"] == key, f"Motion ID mismatch for {key}")
        text = (folder / f"{key}.bvh").read_text(encoding="utf-8")
        frames, timing, *samples = text.split("MOTION\n", 1)[1].splitlines()
        require(int(frames.split(":")[1]) == len(samples) == clip["frames"], f"Bad frames for {key}")
        duration = (len(samples)-1)*float(timing.split(":")[1])
        require(abs(duration - clip["duration"]) < .001, f"Bad duration for {key}")
    print(f"{len(takes)} audio files and {len(moves)} motion clips verified")


if __name__ == "__main__":
    catalogue()
    media()
