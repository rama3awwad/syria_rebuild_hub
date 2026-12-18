import json
from pathlib import Path

p = Path(
    r"C:\Users\acer\.cursor\projects\c-Users-acer-Desktop-syria-rebuild-hub-project\agent-transcripts\17287196-cd74-4f54-b90f-a883fc133b96\17287196-cd74-4f54-b90f-a883fc133b96.jsonl"
)
out_dir = Path("_tmp_specs")
keywords = ["إدارة_الطلبات", "إدارة الطلبات", "طلب جديد", "قيد التنفيذ", "لوحة التحكم"]

for i, line in enumerate(p.open(encoding="utf-8")):
    if not any(k in line for k in keywords):
        continue
    obj = json.loads(line)
    role = obj.get("role")
    texts = []
    for c in obj.get("message", {}).get("content", []):
        if c.get("type") == "text":
            texts.append(c.get("text", ""))
    text = "\n".join(texts)
    hits = [k for k in keywords if k in text]
    print(f"line {i} role={role} len={len(text)} hits={hits}")
    if role == "user" and ("إدارة_الطلبات" in text or "إدارة الطلبات" in text) and len(text) > 5000:
        (out_dir / f"orders_line_{i}.txt").write_text(text, encoding="utf-8")
        print("  saved")
