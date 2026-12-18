"""Build 6 Figma-handoff HTML frames matching project Navbar + design tokens."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "figma-handoff" / "html-batch-1"
PUBLIC = ROOT / "public" / "figma-handoff" / "html-batch-1"

logo = (ROOT / "docs/figma-handoff/_logo.svg.tmp").read_text(encoding="utf-8")
logo = logo.replace("className={className}", 'class="logo"')

SHARED_CSS = """
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { background: #fff; }
  body {
    font-family: Cairo, sans-serif;
    width: 1720px;
    height: 960px;
    overflow: hidden;
  }
  .frame {
    width: 1720px;
    height: 960px;
    background: #ffffff;
    position: relative;
    overflow: hidden;
  }
  /* Navbar — from Navbar.css (beneficiary) */
  .nav {
    position: absolute;
    left: 0; top: 0; width: 1720px; height: 87px;
    background: #fff;
    border-bottom: 1px solid #e5ede9;
  }
  .brand {
    position: absolute;
    left: 1531px; top: 21px; width: 117px; height: 45px;
  }
  .brand svg { width: 117px; height: 45px; display: block; }
  .link {
    position: absolute;
    top: 28px; height: 40px;
    display: inline-flex; align-items: center; justify-content: center;
    font-weight: 500; font-size: 23px; color: #627570;
    text-decoration: none; white-space: nowrap;
  }
  .link-home { left: 1321px; width: 74px; }
  .link-personal { left: 1081px; width: 147px; }
  .link-property { left: 846px; width: 151px; }
  .link-services { left: 658px; width: 87px; font-size: 25px; }
  .link-gis { left: 516px; width: 84px; }
  .link.is-active {
    top: 20px; height: 55px;
    border-radius: 28px;
    background: #f0f7f4;
    color: #17665a;
  }
  .link-personal.is-active { left: 1055px; width: 197px; }
  .link-property.is-active { left: 822px; width: 197px; }
  .link-services.is-active { left: 610px; width: 183px; font-size: 25px; }

  .title {
    position: absolute; left: 981px; top: 118px; width: 640px;
    font-weight: 700; font-size: 34px; line-height: 56px;
    color: #213f3a; text-align: right;
  }
  .subtitle {
    position: absolute; left: 721px; top: 178px; width: 900px;
    font-weight: 500; font-size: 23px; line-height: 38px;
    color: #627570; text-align: right;
  }
  .btn-solid {
    border: 0; border-radius: 27px;
    background: #17665a; color: #fff;
    font-family: Cairo, sans-serif; font-weight: 700; font-size: 19px;
    filter: drop-shadow(0px 2px 4px #d0d0d0);
    cursor: default;
  }
  .btn-outline {
    border-radius: 27px; border: 1px solid #dee8e4; background: #fff;
    color: #17665a; font-family: Cairo, sans-serif; font-weight: 700; font-size: 19px;
    cursor: default;
  }
  .btn-soft {
    border-radius: 16px;
    background: rgba(23,102,90,0.13); border: 1px solid rgba(23,102,90,0.24);
    color: #17665a; font-family: Cairo, sans-serif; font-weight: 700; font-size: 19px;
    cursor: default;
  }
  .btn-text {
    border: 0; background: transparent;
    color: #17665a; font-family: Cairo, sans-serif; font-weight: 700; font-size: 18px;
    cursor: default;
  }
  .pill {
    display: inline-flex; align-items: center; justify-content: center;
    min-height: 30px; padding: 0 14px; border-radius: 12px;
    font-weight: 700; font-size: 14px;
  }
  .pill-done { background: #e2efe8; color: #17665a; }
  .pill-todo { background: #fbf4e7; color: #92651b; }
  .pill-warn { background: #fbf4e7; color: #92651b; }
  .pill-mid { background: #f0f6f4; color: #17665a; }
  .card-border {
    border: 1px solid #17665a;
    border-radius: 24px;
    background: #fff;
  }
  .card-soft {
    border: 1px solid #dee8e4;
    border-radius: 18px;
    background: #fff;
  }
"""


def nav(active: str) -> str:
    def cls(key: str) -> str:
        base = {
            "home": "link link-home",
            "personal": "link link-personal",
            "property": "link link-property",
            "services": "link link-services",
            "gis": "link link-gis",
        }[key]
        return f"{base} is-active" if key == active else base

    return f"""
    <header class="nav">
      <div class="brand">{logo}</div>
      <a class="{cls("home")}" href="#">الرئيسية</a>
      <a class="{cls("personal")}" href="#">ملفي الشخصي</a>
      <a class="{cls("property")}" href="#">معلومات العقار</a>
      <a class="{cls("services")}" href="#">الخدمات</a>
      <span class="{cls("gis")}">لوحة GIS</span>
    </header>
"""


def page(title: str, active: str, extra_css: str, body: str) -> str:
    return f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<title>{title} — Figma Handoff 1720×960</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>
{SHARED_CSS}
{extra_css}
</style>
</head>
<body>
  <div class="frame">
{nav(active)}
{body}
  </div>
</body>
</html>
"""


pages = {}

# 1) Dashboard
pages["01-homeowner-dashboard"] = page(
    "لوحة التحكم",
    "home",
    """
  .stats { position:absolute; left:100px; top:250px; width:1520px; height:116px; display:flex; flex-direction:row-reverse; gap:20px; }
  .stat { flex:1; border:1px solid #dee8e4; border-radius:18px; background:#fff; padding:18px 24px; display:grid; grid-template-columns:1fr auto; grid-template-rows:auto auto; column-gap:12px; direction:rtl; text-align:right; }
  .stat-label { font-weight:500; font-size:18px; color:#627a72; grid-column:1; grid-row:1; }
  .stat-hint { font-weight:400; font-size:14px; color:#627a72; grid-column:1; grid-row:2; }
  .stat-value { grid-column:2; grid-row:1 / span 2; align-self:center; font-weight:700; font-size:38px; color:#203f38; }
  .stat-value.accent { color:#17665a; }
  .section-title { position:absolute; left:100px; top:396px; width:1520px; font-weight:700; font-size:30px; line-height:44px; color:#203f38; text-align:right; }
  .cards { position:absolute; left:100px; top:456px; width:1520px; height:300px; display:flex; flex-direction:row-reverse; gap:28px; }
  .pcard { flex:1; position:relative; padding:28px 32px; direction:rtl; text-align:right; }
  .card-name { font-weight:700; font-size:27px; line-height:42px; color:#203f38; }
  .card-meta { margin-top:4px; font-weight:500; font-size:17px; color:#617a72; }
  .pcard .pill { margin-top:18px; }
  .actions { position:absolute; left:32px; right:32px; bottom:28px; display:flex; flex-direction:row-reverse; gap:16px; }
  .actions button { min-width:160px; height:52px; padding:0 20px; }
  .add { position:absolute; left:100px; top:800px; min-width:200px; height:56px; padding:0 24px; font-size:23px; }
  .note { position:absolute; left:340px; top:814px; width:1280px; font-weight:500; font-size:17px; color:#6b7975; text-align:right; }
""",
    """
    <h1 class="title">لوحة التحكم</h1>
    <p class="subtitle">تابع عقاراتك وتقييماتك من مكان واحد</p>
    <div class="stats">
      <div class="stat"><div class="stat-label">عقارات مسجلة</div><div class="stat-hint">جميع عقاراتك في الحساب</div><div class="stat-value accent">٢</div></div>
      <div class="stat"><div class="stat-label">تقييم مكتمل</div><div class="stat-hint">جاهز لعرض النتيجة</div><div class="stat-value">١</div></div>
      <div class="stat"><div class="stat-label">قيد الإكمال</div><div class="stat-hint">يحتاج متابعة التقييم</div><div class="stat-value">١</div></div>
    </div>
    <h2 class="section-title">عقاراتي</h2>
    <div class="cards">
      <article class="pcard card-border">
        <div class="card-name">عقار المزة</div>
        <div class="card-meta">دمشق · المزة</div>
        <span class="pill pill-done">تقييم مكتمل</span>
        <div class="actions">
          <button class="btn-soft" type="button">عرض النتيجة</button>
          <button class="btn-outline" type="button">الباقات</button>
        </div>
      </article>
      <article class="pcard card-border">
        <div class="card-name">عقار الميدان</div>
        <div class="card-meta">دمشق · الميدان</div>
        <span class="pill pill-todo">تقييم غير مكتمل</span>
        <div class="actions">
          <button class="btn-soft" type="button">أكمل التقييم</button>
        </div>
      </article>
    </div>
    <button class="btn-solid add" type="button">أضف عقار</button>
    <p class="note">لوحة ملخص واختصارات — ليست نموذج إدخال.</p>
""",
)

# 2) Assessment result
pages["02-assessment-result"] = page(
    "نتيجة التقييم",
    "property",
    """
  .panel {
    position:absolute; left:420px; top:250px; width:1200px; height:520px;
    padding:32px; direction:rtl; text-align:right;
  }
  .level-row { display:flex; flex-direction:row-reverse; align-items:center; gap:16px; margin-bottom:24px; }
  .level-label { font-weight:700; font-size:22px; color:#203f38; }
  .services { display:flex; flex-direction:column; gap:14px; margin:8px 0 28px; }
  .svc {
    display:flex; flex-direction:row-reverse; justify-content:space-between; align-items:center;
    height:56px; padding:0 20px; border:1px solid #dee8e4; border-radius:12px; background:#fafcfb;
  }
  .svc-name { font-weight:700; font-size:18px; color:#203f38; }
  .desc { font-weight:500; font-size:18px; line-height:32px; color:#627570; margin-bottom:28px; }
  .footer-actions {
    position:absolute; left:100px; top:820px; width:1520px;
    display:flex; flex-direction:row-reverse; align-items:center; gap:16px;
  }
  .footer-actions .btn-solid, .footer-actions .btn-outline { min-width:210px; height:56px; padding:0 24px; font-size:19px; }
  .footer-actions .btn-text { margin-inline-start:auto; }
""",
    """
    <h1 class="title">نتيجة التقييم</h1>
    <p class="subtitle">ملخص حالة العقار ومستوى الضرر</p>
    <section class="panel card-soft">
      <div class="level-row">
        <span class="level-label">مستوى الضرر الإجمالي</span>
        <span class="pill pill-warn">شديد</span>
      </div>
      <div class="services">
        <div class="svc"><span class="svc-name">دهان</span><span class="pill pill-mid">متوسط</span></div>
        <div class="svc"><span class="svc-name">سباكة</span><span class="pill pill-warn">شديد</span></div>
        <div class="svc"><span class="svc-name">بلاط</span><span class="pill pill-done">خفيف</span></div>
      </div>
      <p class="desc">يحتوي العقار على أضرار متعددة تتطلب تدخلاً مرتباً لإصلاح الأنظمة المتضررة وضمان سلامة الاستخدام.</p>
    </section>
    <div class="footer-actions">
      <button class="btn-solid" type="button">عرض خطة التعافي</button>
      <button class="btn-outline" type="button">الباقات المناسبة</button>
      <button class="btn-text" type="button">تعديل بيانات العقار</button>
    </div>
""",
)

# 3) Recovery plan
pages["03-recovery-plan"] = page(
    "التوصيات وخطة التعافي",
    "property",
    """
  .list { position:absolute; left:420px; top:250px; width:1200px; display:flex; flex-direction:column; gap:14px; }
  .item {
    display:flex; flex-direction:row-reverse; align-items:center; gap:18px;
    min-height:88px; padding:16px 20px; direction:rtl; text-align:right;
  }
  .num {
    width:40px; height:40px; border-radius:50%; background:#f0f6f4; color:#17665a;
    display:inline-flex; align-items:center; justify-content:center; font-weight:700; font-size:18px; flex:0 0 auto;
  }
  .item-body { flex:1; min-width:0; }
  .item-title { font-weight:700; font-size:20px; color:#203f38; }
  .item-desc { margin-top:4px; font-weight:500; font-size:16px; color:#627a72; }
  .scope {
    position:absolute; left:520px; top:740px; width:700px; height:52px;
    display:flex; align-items:center; justify-content:center;
    background:#f0f6f4; border-radius:12px; color:#17665a; font-weight:600; font-size:16px;
  }
  .footer-actions {
    position:absolute; left:100px; top:820px; width:1520px;
    display:flex; flex-direction:row-reverse; align-items:center; gap:16px;
  }
  .footer-actions button { min-width:230px; height:56px; padding:0 24px; }
""",
    """
    <h1 class="title">التوصيات وخطة التعافي</h1>
    <p class="subtitle">خطوات عملية مرتبة حسب الأولوية لبدء الترميم</p>
    <div class="list">
      <article class="item card-soft"><span class="num">١</span><div class="item-body"><div class="item-title">إصلاح تمديدات المياه</div><div class="item-desc">معالجة التسريبات والأنابيب المتضررة</div></div><span class="pill pill-warn">أولوية عالية</span></article>
      <article class="item card-soft"><span class="num">٢</span><div class="item-body"><div class="item-title">ترميم ودهان الجدران</div><div class="item-desc">إصلاح الشقوق ثم الدهان</div></div><span class="pill pill-warn">أولوية عالية</span></article>
      <article class="item card-soft"><span class="num">٣</span><div class="item-body"><div class="item-title">إعادة تأهيل الأرضيات</div><div class="item-desc">استبدال البلاط التالف</div></div><span class="pill pill-mid">أولوية متوسطة</span></article>
      <article class="item card-soft"><span class="num">٤</span><div class="item-body"><div class="item-title">فحص الشبكة الكهربائية</div><div class="item-desc">تأمين التوصيلات قبل التشغيل الكامل</div></div><span class="pill pill-mid">أولوية متوسطة</span></article>
    </div>
    <div class="scope">تقدير أولي للنطاق: أعمال سباكة ودهان</div>
    <div class="footer-actions">
      <button class="btn-solid" type="button">انتقل إلى الباقات المناسبة</button>
      <button class="btn-outline" type="button">العودة لنتيجة التقييم</button>
    </div>
""",
)

# 4) Package details
pages["04-package-details"] = page(
    "تفاصيل الباقة",
    "services",
    """
  .panel {
    position:absolute; left:300px; top:240px; width:1320px; height:560px;
    padding:28px 32px; direction:rtl; text-align:right;
  }
  .pkg-name { font-weight:700; font-size:27px; color:#203f38; }
  .pkg-meta { margin-top:4px; font-weight:500; font-size:17px; color:#617a72; margin-bottom:22px; }
  .cols { display:flex; flex-direction:row-reverse; gap:24px; }
  .col { flex:1; min-width:0; }
  .col h3 { font-weight:700; font-size:20px; color:#203f38; margin-bottom:12px; }
  .col ul { list-style:none; display:flex; flex-direction:column; gap:10px; }
  .col li {
    padding:12px 16px; border:1px solid #dee8e4; border-radius:12px; background:#fafcfb;
    font-weight:500; font-size:17px; color:#203f38;
  }
  .cost { margin-top:22px; border-top:1px solid #d9e8e1; padding-top:18px; }
  .cost-row { display:flex; flex-direction:row-reverse; justify-content:space-between; margin-bottom:10px; font-size:18px; }
  .cost-row span:first-child { color:#627a72; font-weight:500; }
  .cost-row span:last-child { color:#203f38; font-weight:700; direction:ltr; unicode-bidi:isolate; }
  .cost-total { margin-top:8px; font-size:22px; }
  .cost-total span:last-child { color:#17665a; }
  .footer-actions {
    position:absolute; left:100px; top:840px; width:1520px;
    display:flex; flex-direction:row-reverse; align-items:center; gap:16px;
  }
  .footer-actions button { min-width:200px; height:56px; padding:0 24px; }
  .footer-actions .btn-text { margin-inline-start:auto; }
""",
    """
    <h1 class="title">تفاصيل الباقة</h1>
    <p class="subtitle">نطاق الأعمال والمواد والتكلفة التقديرية</p>
    <section class="panel card-border">
      <div class="pkg-name">باقة ترميم متوسطة</div>
      <div class="pkg-meta">ورشة الإتقان · بيانات تقديرية للعرض</div>
      <div class="cols">
        <div class="col">
          <h3>نطاق الأعمال</h3>
          <ul>
            <li>دهان غرف المعيشة</li>
            <li>إصلاح سباكة المطبخ</li>
            <li>استبدال بلاط الحمام</li>
          </ul>
        </div>
        <div class="col">
          <h3>المواد والاحتياجات</h3>
          <ul>
            <li>دهانات ومواد تشطيب</li>
            <li>مواسير ولوازم سباكة</li>
            <li>بلاط وأدوات تثبيت</li>
          </ul>
        </div>
      </div>
      <div class="cost">
        <div class="cost-row"><span>أجور تقديرية</span><span>$1,200</span></div>
        <div class="cost-row"><span>مواد تقديرية</span><span>$800</span></div>
        <div class="cost-row cost-total"><span>الإجمالي التقديري</span><span>$2,000</span></div>
      </div>
    </section>
    <div class="footer-actions">
      <button class="btn-solid" type="button">تأكيد الطلب</button>
      <button class="btn-outline" type="button">العودة للباقات</button>
      <button class="btn-text" type="button">مقارنة مع باقة أخرى</button>
    </div>
""",
)

# 5) Compare packages
pages["05-packages-compare"] = page(
    "مقارنة الحزم",
    "services",
    """
  .compare {
    position:absolute; left:100px; top:250px; width:1520px; height:540px;
    display:flex; flex-direction:row-reverse; gap:28px;
  }
  .pkg {
    flex:1; position:relative; padding:28px 28px 100px; direction:rtl; text-align:right;
  }
  .pkg.featured { background:#f7fbf9; }
  .pkg-name { font-weight:700; font-size:27px; color:#203f38; }
  .price { margin-top:8px; font-weight:700; font-size:26px; color:#17665a; direction:ltr; unicode-bidi:isolate; }
  .rows { margin-top:24px; display:flex; flex-direction:column; gap:12px; }
  .row {
    display:flex; flex-direction:row-reverse; justify-content:space-between; align-items:center;
    min-height:48px; padding:0 16px; border:1px solid #dee8e4; border-radius:12px; background:#fff;
  }
  .row .k { font-weight:500; font-size:16px; color:#627a72; }
  .row .v { font-weight:700; font-size:16px; color:#203f38; }
  .pick {
    position:absolute; left:28px; right:28px; bottom:28px; height:52px; width:auto;
  }
""",
    """
    <h1 class="title">مقارنة الحزم</h1>
    <p class="subtitle">قارن الأعمال والمواد والتكاليف ثم اختر المسار المناسب</p>
    <div class="compare">
      <article class="pkg card-border featured">
        <div class="pkg-name">باقة متوسطة</div>
        <div class="price">$2,000</div>
        <div class="rows">
          <div class="row"><span class="k">الأعمال</span><span class="v">أشمل</span></div>
          <div class="row"><span class="k">المواد</span><span class="v">أفضل جودة تقديرية</span></div>
          <div class="row"><span class="k">التكلفة</span><span class="v">$2,000</span></div>
          <div class="row"><span class="k">المدة</span><span class="v">٣ أسابيع</span></div>
        </div>
        <button class="btn-solid pick" type="button">اختر هذه الباقة</button>
      </article>
      <article class="pkg card-border">
        <div class="pkg-name">باقة أساسية</div>
        <div class="price">$1,500</div>
        <div class="rows">
          <div class="row"><span class="k">الأعمال</span><span class="v">محدودة</span></div>
          <div class="row"><span class="k">المواد</span><span class="v">أساسية</span></div>
          <div class="row"><span class="k">التكلفة</span><span class="v">$1,500</span></div>
          <div class="row"><span class="k">المدة</span><span class="v">أسبوعان</span></div>
        </div>
        <button class="btn-outline pick" type="button">اختر هذه الباقة</button>
      </article>
    </div>
""",
)

# 6) Order confirmation
pages["06-order-confirmation"] = page(
    "تأكيد الطلب",
    "services",
    """
  .panel {
    position:absolute; left:460px; top:260px; width:800px; height:420px;
    padding:36px 40px; direction:rtl; text-align:right;
  }
  .ok-title { font-weight:700; font-size:30px; color:#203f38; margin-bottom:8px; }
  .ok-sub { font-weight:500; font-size:18px; color:#627570; margin-bottom:28px; }
  .summary { display:flex; flex-direction:column; gap:12px; margin-bottom:24px; }
  .srow {
    display:flex; flex-direction:row-reverse; justify-content:space-between; align-items:center;
    min-height:48px; padding:0 16px; border:1px solid #dee8e4; border-radius:12px; background:#fafcfb;
  }
  .srow .k { font-weight:500; font-size:16px; color:#627a72; }
  .srow .v { font-weight:700; font-size:17px; color:#203f38; }
  .hint { font-weight:500; font-size:15px; color:#6b7975; }
  .footer-actions {
    position:absolute; left:460px; top:720px; width:800px;
    display:flex; flex-direction:row-reverse; gap:16px;
  }
  .footer-actions button { flex:1; height:56px; }
""",
    """
    <h1 class="title">تأكيد الطلب</h1>
    <p class="subtitle">متابعة ما بعد إرسال طلب الباقة</p>
    <section class="panel card-soft">
      <div class="ok-title">تم استلام طلبك</div>
      <div class="ok-sub">سنراجع الطلب ونعود إليك ضمن مسار تجريبي للعرض.</div>
      <div class="summary">
        <div class="srow"><span class="k">الباقة</span><span class="v">باقة ترميم متوسطة</span></div>
        <div class="srow"><span class="k">التكلفة التقديرية</span><span class="v">$2,000</span></div>
        <div class="srow"><span class="k">الحالة</span><span class="pill pill-todo">طلب جديد</span></div>
      </div>
      <p class="hint">البيانات والتكاليف تقديرية لأغراض العرض فقط.</p>
    </section>
    <div class="footer-actions">
      <button class="btn-solid" type="button">العودة للوحة التحكم</button>
      <button class="btn-outline" type="button">العودة للخدمات</button>
    </div>
""",
)


def write_all():
    for folder in (OUT, PUBLIC):
        folder.mkdir(parents=True, exist_ok=True)
        for name, html in pages.items():
            path = folder / f"{name}.html"
            path.write_text(html, encoding="utf-8")
            print("wrote", path.relative_to(ROOT))

    index = OUT / "README.md"
    index.write_text(
        """# HTML Batch 1 — ست واجهات لإغلاق وحدتي العرض 1 و 2

Frames ثابتة **1720 × 960** متوافقة مع Navbar وألوان ومكوّنات مشروع إعمار.

| الملف | الشاشة | تبويب Navbar النشط |
|------|--------|---------------------|
| `01-homeowner-dashboard.html` | لوحة التحكم | الرئيسية |
| `02-assessment-result.html` | نتيجة التقييم | معلومات العقار |
| `03-recovery-plan.html` | التوصيات وخطة التعافي | معلومات العقار |
| `04-package-details.html` | تفاصيل الباقة | الخدمات |
| `05-packages-compare.html` | مقارنة الحزم | الخدمات |
| `06-order-confirmation.html` | تأكيد الطلب | الخدمات |

## للمصممة
1. افتحي كل ملف في المتصفح للمراجعة.
2. استورديه إلى Figma عبر **html.to.design** (أو أداة مشابهة).
3. لا تغيّري شكل الـ Navbar؛ هو مطابق للكود الحالي.

معاينة عبر Vite: `http://localhost:5173/figma-handoff/html-batch-1/01-homeowner-dashboard.html`
""",
        encoding="utf-8",
    )
    print("wrote", index.relative_to(ROOT))


if __name__ == "__main__":
    write_all()
