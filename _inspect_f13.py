import json
import re

path = r"C:\Users\acer\.cursor\projects\c-Users-acer-Desktop-syria-rebuild-hub-project\agent-transcripts\01b93ade-4d8e-4729-bf59-ae7d5ea0c553\01b93ade-4d8e-4729-bf59-ae7d5ea0c553.jsonl"
with open(path, "r", encoding="utf-8") as f:
    lines = f.readlines()

for idx in [339, 340, 302, 303]:
    if idx >= len(lines):
        continue
    obj = json.loads(lines[idx])
    content = obj.get("message", {}).get("content", [])
    print("=== line", idx, "role", obj.get("role"), "parts", [p.get("type") for p in content])
    for part in content:
        if part.get("type") == "text":
            t = part.get("text", "")
            imgs = re.findall(r"image-[a-f0-9-]+\.png", t)
            print("  text len", len(t), "imgs in text", imgs[:8])
            for label in [
                "إدارة الطلبات",
                "متاح",
                "تابع طلبات",
                "تُعرض",
                "Frame 13",
                "Frame 12",
                "طلبات جديدة",
                "ملغاة",
            ]:
                print(" ", label, t.count(label))
        if "image_files" in str(part.get("type", "")) or "image" in part:
            print("  part keys", part.keys())
            if "image_files" in part:
                print("  image_files", part["image_files"])
    # Also dump raw for image_files pattern near start
    raw = lines[idx][:2000]
    imgs2 = re.findall(r"image-[a-f0-9-]+\.png", raw)
    print("  raw start imgs", imgs2)
