import json
import re

path = r"C:\Users\acer\.cursor\projects\c-Users-acer-Desktop-syria-rebuild-hub-project\agent-transcripts\de1c3a09-0322-42d5-b8b6-1aec0e8f9c91\de1c3a09-0322-42d5-b8b6-1aec0e8f9c91.jsonl"

with open(path, encoding="utf-8") as f:
    obj = json.loads([l for i, l in enumerate(f, 1) if i == 53][0])

text = "".join(
    c.get("text", "")
    for c in obj["message"]["content"]
    if isinstance(c, dict) and c.get("type") == "text"
)

idx13 = text.find("هذه الواجهة الرئيسية")
idx10 = text.find("وبعدها واجهة طلباتي")
f13 = text[idx13:idx10]
f10 = text[idx10:]

arabic_re = re.compile(r"/\* ([\u0600-\u06FF][^*]{0,100}) \*/")


def labels_with_pos(chunk):
    items = []
    for m in arabic_re.finditer(chunk):
        label = m.group(1).strip()
        sn = chunk[m.start() : m.start() + 220]
        left = re.search(r"left: (\d+)px", sn)
        top = re.search(r"top: (\d+)px", sn)
        items.append(
            (label, int(left.group(1)) if left else None, int(top.group(1)) if top else None)
        )
    return items


for name, chunk in [("Frame 13 (home CSS block)", f13), ("Frame 10 (orders CSS block)", f10)]:
    print("=" * 60)
    print(name)
    print("--- Column header candidates (exact comment text) ---")
    for h in [
        "الطلب والخدمة",
        "صاحب الطلب",
        "المرحلة الحالية",
        "الوقت المتوقع لإنهاء المرحلة",
        "حالة الطلب",
        "تاريخ الاستلام",
        "التقييم",
    ]:
        for m in re.finditer(re.escape(f"/* {h} */"), chunk):
            sn = chunk[m.start() : m.start() + 220]
            left = re.search(r"left: (\d+)px", sn)
            top = re.search(r"top: (\d+)px", sn)
            print(f"  {h!r}: left={left.group(1) if left else '?'} top={top.group(1) if top else '?'}")

    print("--- Row / cell text (unique, with left when in table zone) ---")
    skip_prefixes = (
        "إعمار",
        "الرئيسية",
        "ملفي",
        "طلباتي",
        "لوحة",
        "GIS",
        "حساب",
        "ورشة",
        "الكل",
        "جديدة",
        "مكتملة",
        "ابحث",
        "تصفية",
        "البحث",
        "طلبات الخدمة",
        "الطلبات الواردة",
        "إدارة",
        "حالة التوفر",
        "متاح",
        "عرض الكل",
        "ترتيب",
        "تصفية الخدمة",
    )
    seen = set()
    rows = []
    for label, left, top in labels_with_pos(chunk):
        if any(label.startswith(p) for p in skip_prefixes):
            continue
        if label in seen:
            continue
        if left is not None and left <= 1350:
            seen.add(label)
            rows.append((left, top or 9999, label))
    for left, top, label in sorted(rows, key=lambda x: (-x[0], x[1])):
        print(f"  left={left:4d} top={top:4d} | {label}")

    print("--- Action buttons ---")
    for btn in ["تحديث كل المراحل", "عرض الطلب"]:
        print(f"  {btn}: count={chunk.count(btn)}")

    print("--- Status / rating strings ---")
    for s in [
        "طلب جديد",
        "بانتظار التأكيد",
        "قيد التنفيذ",
        "مكتمل",
        "لم يتم التقييم بعد",
        "دهان الصالة",
        "اصلاح تمديدات المطبخ",
        "أرضيات الصالة",
        "دهان الغرفة",
        "منذ ساعتين",
        "منذ 3 أيام",
        "منذ 5 أيام",
    ]:
        c = chunk.count(s)
        if c:
            print(f"  {s}: {c}")

    print("--- Badge fill colors ---")
    for color in ["#FFF5E2", "#F5CCC5", "#F0F7F4", "#92651B", "#A14738"]:
        print(f"  {color}: {chunk.count(color)}")

    print()