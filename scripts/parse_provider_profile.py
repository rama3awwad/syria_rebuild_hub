import re
from pathlib import Path

text = Path("_tmp_specs/line_435_user.txt").read_text(encoding="utf-8")
# Keep only first frame (before second duplicate)
parts = text.split("/* ملف_شخصي_للمستفيد")
first = parts[0]

# Extract blocks: comment + following css until next comment
pattern = re.compile(r"/\*\s*([^*]+?)\s*\*/\s*((?:(?!/\*).)+)", re.S)
blocks = []
for m in pattern.finditer(first):
    name = m.group(1).strip()
    css = m.group(2).strip()
    # pull key props
    props = {}
    for key in ("width", "height", "left", "top", "gap", "padding", "background", "border", "border-radius", "font-size", "font-weight", "color", "line-height", "text-align", "display", "flex-direction", "align-items", "justify-content"):
        mm = re.search(rf"{key}:\s*([^;]+);", css)
        if mm:
            props[key] = mm.group(1).strip()
    blocks.append((name, props, css[:200]))

out = Path("_tmp_specs/profile_structure.txt")
lines = []
for name, props, _ in blocks:
    interesting = {k: props[k] for k in props if k in ("width","height","left","top","gap","padding","background","border","border-radius","font-size","font-weight","color","display","flex-direction")}
    if interesting or any(x in name for x in ["معلومات","بيانات","حفظ","إلغاء","نوع","اختصاص","فرد","ورشة","مستخدم","الاسم","هاتف","مدينة","منطقة","مهنة","عنوان","إضافة"]):
        lines.append(f"{name} | {interesting}")
out.write_text("\n".join(lines), encoding="utf-8")
print("blocks", len(blocks), "written", len(lines))
print("\n".join(lines[:80]))
