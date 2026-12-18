from pathlib import Path

root = Path(__file__).resolve().parents[1]
logo = (root / "docs/figma-handoff/_logo.svg.tmp").read_text(encoding="utf-8")
logo = logo.replace("className={className}", 'class="logo"')

html = f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<title>لوحة التحكم — Figma Handoff 1720×960</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{ background: #fff; }}
  body {{
    font-family: Cairo, sans-serif;
    width: 1720px;
    height: 960px;
    overflow: hidden;
  }}
  .frame {{
    width: 1720px;
    height: 960px;
    background: #ffffff;
    position: relative;
    overflow: hidden;
  }}
  .nav {{
    position: absolute;
    left: 0; top: 0; width: 1720px; height: 87px;
    background: #fff;
    border-bottom: 1px solid #e5ede9;
  }}
  .brand {{
    position: absolute;
    left: 1531px; top: 21px; width: 117px; height: 45px;
  }}
  .brand svg {{ width: 117px; height: 45px; display: block; }}
  .link {{
    position: absolute;
    top: 28px; height: 40px;
    display: inline-flex; align-items: center; justify-content: center;
    font-weight: 500; font-size: 23px; color: #627570;
    text-decoration: none; white-space: nowrap;
  }}
  .link-home {{ left: 1310px; width: 96px; top: 20px; height: 55px;
    border-radius: 28px; background: #f0f7f4; color: #17665a; }}
  .link-personal {{ left: 1081px; width: 147px; }}
  .link-property {{ left: 846px; width: 151px; }}
  .link-services {{ left: 658px; width: 87px; font-size: 25px; }}
  .link-gis {{ left: 516px; width: 84px; color: #627570; }}
  .title {{
    position: absolute; left: 981px; top: 118px; width: 640px;
    font-weight: 700; font-size: 34px; line-height: 56px;
    color: #213f3a; text-align: right;
  }}
  .subtitle {{
    position: absolute; left: 721px; top: 178px; width: 900px;
    font-weight: 500; font-size: 23px; line-height: 38px;
    color: #627570; text-align: right;
  }}
  .stats {{
    position: absolute; left: 100px; top: 250px; width: 1520px; height: 116px;
    display: flex; flex-direction: row-reverse; gap: 20px;
  }}
  .stat {{
    flex: 1;
    border: 1px solid #dee8e4;
    border-radius: 18px;
    background: #fff;
    padding: 18px 24px;
    display: grid;
    grid-template-columns: 1fr auto;
    grid-template-rows: auto auto;
    column-gap: 12px;
    direction: rtl;
    text-align: right;
  }}
  .stat-label {{ font-weight: 500; font-size: 18px; color: #627a72; grid-column: 1; grid-row: 1; }}
  .stat-hint {{ font-weight: 400; font-size: 14px; color: #627a72; grid-column: 1; grid-row: 2; }}
  .stat-value {{ grid-column: 2; grid-row: 1 / span 2; align-self: center; font-weight: 700; font-size: 38px; color: #203f38; }}
  .stat-value.accent {{ color: #17665a; }}
  .section-title {{
    position: absolute; left: 100px; top: 396px; width: 1520px;
    font-weight: 700; font-size: 30px; line-height: 44px;
    color: #203f38; text-align: right;
  }}
  .cards {{
    position: absolute; left: 100px; top: 456px; width: 1520px; height: 320px;
    display: flex; flex-direction: row-reverse; gap: 28px;
  }}
  .card {{
    flex: 1;
    border: 1px solid #17665a;
    border-radius: 24px;
    background: #fff;
    position: relative;
    padding: 28px 32px;
    direction: rtl;
    text-align: right;
  }}
  .card-name {{ font-weight: 700; font-size: 27px; line-height: 42px; color: #203f38; }}
  .card-meta {{ margin-top: 4px; font-weight: 500; font-size: 17px; color: #617a72; }}
  .pill {{
    display: inline-flex; align-items: center; justify-content: center;
    margin-top: 18px; min-width: 140px; height: 30px; padding: 0 14px;
    border-radius: 12px; font-weight: 700; font-size: 14px;
  }}
  .pill-done {{ background: #e2efe8; color: #17665a; }}
  .pill-todo {{ background: #fbf4e7; color: #92651b; }}
  .actions {{
    position: absolute; left: 32px; right: 32px; bottom: 28px;
    display: flex; flex-direction: row-reverse; gap: 16px; align-items: center;
  }}
  .btn-soft {{
    min-width: 170px; height: 52px; padding: 0 22px;
    border-radius: 16px;
    background: rgba(23,102,90,0.13); border: 1px solid rgba(23,102,90,0.24);
    color: #17665a; font-family: Cairo, sans-serif; font-weight: 700; font-size: 19px;
  }}
  .btn-solid {{
    min-width: 200px; height: 56px; padding: 0 22px;
    border: 0; border-radius: 27px;
    background: #17665a; color: #fff;
    font-family: Cairo, sans-serif; font-weight: 700; font-size: 23px;
    filter: drop-shadow(0px 2px 4px #d0d0d0);
  }}
  .btn-outline {{
    min-width: 160px; height: 52px; padding: 0 22px;
    border-radius: 27px; border: 1px solid #dee8e4; background: #fff;
    color: #17665a; font-family: Cairo, sans-serif; font-weight: 700; font-size: 19px;
  }}
  .add {{ position: absolute; left: 100px; top: 820px; }}
  .note {{
    position: absolute; left: 340px; top: 834px; width: 1280px;
    font-weight: 500; font-size: 17px; color: #6b7975; text-align: right;
  }}
</style>
</head>
<body>
  <div class="frame" id="artboard">
    <header class="nav">
      <div class="brand">{logo}</div>
      <a class="link link-home" href="#">الرئيسية</a>
      <a class="link link-personal" href="#">ملفي الشخصي</a>
      <a class="link link-property" href="#">معلومات العقار</a>
      <a class="link link-services" href="#">الخدمات</a>
      <span class="link link-gis">لوحة GIS</span>
    </header>

    <h1 class="title">لوحة التحكم</h1>
    <p class="subtitle">تابع عقاراتك وتقييماتك من مكان واحد</p>

    <div class="stats">
      <div class="stat">
        <div class="stat-label">عقارات مسجلة</div>
        <div class="stat-hint">جميع عقاراتك في الحساب</div>
        <div class="stat-value accent">٢</div>
      </div>
      <div class="stat">
        <div class="stat-label">تقييم مكتمل</div>
        <div class="stat-hint">جاهز لعرض النتيجة</div>
        <div class="stat-value">١</div>
      </div>
      <div class="stat">
        <div class="stat-label">قيد الإكمال</div>
        <div class="stat-hint">يحتاج متابعة التقييم</div>
        <div class="stat-value">١</div>
      </div>
    </div>

    <h2 class="section-title">عقاراتي</h2>

    <div class="cards">
      <article class="card">
        <div class="card-name">عقار المزة</div>
        <div class="card-meta">دمشق · المزة</div>
        <span class="pill pill-done">تقييم مكتمل</span>
        <div class="actions">
          <button class="btn-soft" type="button">عرض النتيجة</button>
          <button class="btn-outline" type="button">الباقات</button>
        </div>
      </article>
      <article class="card">
        <div class="card-name">عقار الميدان</div>
        <div class="card-meta">دمشق · الميدان</div>
        <span class="pill pill-todo">تقييم غير مكتمل</span>
        <div class="actions">
          <button class="btn-soft" type="button">أكمل التقييم</button>
        </div>
      </article>
    </div>

    <button class="btn-solid add" type="button">أضف عقار</button>
    <p class="note">هذه لوحة ملخص واختصارات — وليست نموذج إدخال.</p>
  </div>
</body>
</html>
"""

for rel in (
    "public/figma-handoff/homeowner-dashboard-1720.html",
    "docs/figma-handoff/homeowner-dashboard-1720.html",
):
    path = root / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(html, encoding="utf-8")
    print("wrote", path)
