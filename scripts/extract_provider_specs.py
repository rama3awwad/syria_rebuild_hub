import json
from pathlib import Path

p = Path(
    r"C:\Users\acer\.cursor\projects\c-Users-acer-Desktop-syria-rebuild-hub-project\agent-transcripts\17287196-cd74-4f54-b90f-a883fc133b96\17287196-cd74-4f54-b90f-a883fc133b96.jsonl"
)
out_dir = Path(r"C:\Users\acer\Desktop\syria_rebuild_hub_project\_tmp_specs")
out_dir.mkdir(exist_ok=True)

lines = list(p.open(encoding="utf-8"))

for idx in [435, 436, 437, 438, 439, 440, 441, 442]:
    if idx >= len(lines):
        break
    obj = json.loads(lines[idx])
    role = obj.get("role")
    parts = []
    for c in obj.get("message", {}).get("content", []):
        if c.get("type") == "text":
            parts.append(c.get("text", ""))
    text = "\n".join(parts)
    path = out_dir / f"line_{idx}_{role}.txt"
    path.write_text(text, encoding="utf-8")
    print(f"wrote {path.name} len={len(text)}")
