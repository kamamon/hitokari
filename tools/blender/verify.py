"""Validate GLB structure and transparent frames; assemble a sheet."""
import json
import struct
import sys
from pathlib import Path
from PIL import Image

root = Path(sys.argv[1])
manifest = json.loads((root / "manifest.json").read_text(encoding="utf-8"))
data = (root / "model.glb").read_bytes()
magic, version, length = struct.unpack_from("<4sII", data)
assert magic == b"glTF" and version == 2 and length == len(data), "Invalid GLB"
size, kind = struct.unpack_from("<I4s", data, 12)
assert kind == b"JSON" and size <= len(data) - 20
model = json.loads(data[20:20+size])
assert model.get("meshes") and model.get("skins"), "Mesh/skin missing"
joint_count = max(len(s["joints"]) for s in model["skins"])
assert joint_count >= manifest["bone_count"], "Missing skeleton joints"
animations = [a.get("name", "") for a in model.get("animations", [])]
assert len(animations) >= len(manifest["clips"]), f"Animation count: {animations}"
assert all(any(clip in n.lower() for n in animations) for clip in manifest["clips"]), animations
assert (root / "model.blend").stat().st_size > 0
n = manifest["sprite_size"]
count = len(manifest["sample_frames"])
sheet = Image.new("RGBA", (n * count, n * len(manifest["clips"])), (0, 0, 0, 0))
for row, clip in enumerate(manifest["clips"]):
    differences = set()
    for col in range(count):
        with Image.open(root / "frames" / f"{clip}-{col:02d}.png") as frame:
            assert frame.mode == "RGBA" and frame.size == (n, n)
            alpha = frame.getchannel("A")
            lo, hi = alpha.getextrema()
            assert lo == 0 and hi > 200 and alpha.getbbox(), f"Bad alpha: {clip}-{col}"
            differences.add(frame.tobytes())
            sheet.paste(frame, (col*n, row*n))
    assert len(differences) > 1, f"No visible change in {clip}"
sheet.save(root / "sprite-sheet.png")
with Image.open(root / "frames" / "idle-00.png") as preview:
    preview.save(root / "preview.png")
report = {
    "status": "passed", "glb_bytes": len(data), "meshes": len(model["meshes"]),
    "joints": joint_count, "animations": animations,
    "sprite_frames": count * len(manifest["clips"]),
    "sheet_dimensions": list(sheet.size),
    "limitations": ["Structural validation only", "Not approved game artwork",
                    "No real-device performance or artistic quality validation"]
}
(root / "validation.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
print(json.dumps(report, indent=2))
