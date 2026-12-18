import re
from pathlib import Path

# Assistant plan around line 434 was overwritten? Check if we have it
# Extract from orders_line_437
text = Path("_tmp_specs/orders_line_437.txt").read_text(encoding="utf-8")

# Find CSS sections after SVG
# Look for إدارة_الطلبات frame
idx = text.find("/* إدارة_الطلبات")
if idx < 0:
    idx = text.find("إدارة_الطلبات")
print("orders css idx", idx)

# Also find profile SVG end / CSS start markers
for marker in [
    "/* إدارة_الطلبات",
    "/* ملف_شخصي_للمقدم",
    "أخبرني ماذا سنفعل الآن",
    "طلب جديد",
    "قيد التنفيذ",
    "height: 960px",
    "height: 1087px",
]:
    print(marker, text.find(marker))

# Save CSS tail starting from first /* Frame or إدارة
# Heuristic: CSS dumps often start near end after </svg>
svg_end = text.rfind("</svg>")
print("last </svg>", svg_end, "total", len(text))
tail = text[svg_end + 6 :] if svg_end >= 0 else text[-200000:]
Path("_tmp_specs/line437_after_svg.txt").write_text(tail, encoding="utf-8")
print("tail len", len(tail))
print("tail start:", repr(tail[:300]))

# Also extract earlier assistant message about what to do - search transcript
import json
p = Path(
    r"C:\Users\acer\.cursor\projects\c-Users-acer-Desktop-syria-rebuild-hub-project\agent-transcripts\17287196-cd74-4f54-b90f-a883fc133b96\17287196-cd74-4f54-b90f-a883fc133b96.jsonl"
)
# Get line 434 content properly - might be empty if tool_use only
lines = list(p.open(encoding="utf-8"))
for idx in range(430, 450):
    if idx >= len(lines):
        break
    obj = json.loads(lines[idx])
    texts = [
        c.get("text", "")
        for c in obj.get("message", {}).get("content", [])
        if c.get("type") == "text"
    ]
    t = "\n".join(texts)
    if t.strip():
        print("---", idx, obj.get("role"), "len", len(t))
        print(t[:800].replace("\n", " | "))
        print()
