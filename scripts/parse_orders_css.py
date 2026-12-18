import re
from pathlib import Path

text = Path("_tmp_specs/line437_after_svg.txt").read_text(encoding="utf-8")
# strip trailing question
if "أخبرني" in text:
    text = text[: text.find("أخبرني")]

pattern = re.compile(r"/\*\s*([^*]+?)\s*\*/\s*((?:(?!/\*).)+)", re.S)
lines = []
for m in pattern.finditer(text):
    name = m.group(1).strip()
    css = m.group(2).strip()
    props = {}
    for key in (
        "width",
        "height",
        "left",
        "top",
        "gap",
        "padding",
        "background",
        "border",
        "border-radius",
        "font-size",
        "font-weight",
        "color",
        "display",
        "flex-direction",
        "box-shadow",
    ):
        mm = re.search(rf"{key}:\s*([^;]+);", css)
        if mm:
            props[key] = mm.group(1).strip()
    interesting = {
        k: props[k]
        for k in props
        if k
        in (
            "width",
            "height",
            "left",
            "top",
            "gap",
            "padding",
            "background",
            "border",
            "border-radius",
            "font-size",
            "font-weight",
            "color",
            "display",
            "flex-direction",
            "box-shadow",
        )
    }
    lines.append(f"{name} | {interesting}")

out = Path("_tmp_specs/orders_structure.txt")
out.write_text("\n".join(lines), encoding="utf-8")
print("blocks", len(lines))
print("\n".join(lines[:120]))
print("---")
print("\n".join(lines[120:240]))
