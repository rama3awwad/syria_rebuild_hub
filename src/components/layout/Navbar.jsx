import { NavLink } from "react-router-dom";
import BrandLogo from "./BrandLogo.jsx";
import "./Navbar.css";

const BENEFICIARY_ITEMS = [
  { key: "home", label: "الرئيسية", to: "/beneficiary/home", end: true },
  { key: "personal", label: "ملفي الشخصي", to: "/beneficiary/personal-info" },
  {
    key: "property",
    label: "معلومات العقار",
    to: "/beneficiary/property-info",
  },
  {
    key: "services",
    label: "الخدمات",
    to: "/beneficiary/services",
  },
  {
    key: "gis",
    label: "لوحة GIS",
    to: "/government/gis",
  },
];

const PROVIDER_ITEMS = [
  /** Figma Frame 13 — provider home. */
  { key: "home", label: "الرئيسية", to: "/provider/home", end: true },
  { key: "personal", label: "ملفي الشخصي", to: "/provider/profile" },
  /** Figma Frame 10 — طلباتي / إدارة الطلبات. */
  { key: "orders", label: "طلباتي", to: "/provider/orders" },
  {
    key: "gis",
    label: "لوحة GIS",
    to: "/government/gis",
  },
];

export default function Navbar({
  activeKey = "personal",
  variant = "beneficiary",
}) {
  const items = variant === "provider" ? PROVIDER_ITEMS : BENEFICIARY_ITEMS;
  const brandTo = variant === "provider" ? "/provider/home" : "/";

  return (
    <header
      className={`app-navbar${variant === "provider" ? " app-navbar--provider" : ""}`}
      role="banner"
    >
      <div className="app-navbar__inner">
        <NavLink
          to={brandTo}
          className="app-navbar__brand"
          aria-label="إعمار — الصفحة الرئيسية"
        >
          <BrandLogo className="app-navbar__logo" />
        </NavLink>

        <nav className="app-navbar__nav" aria-label="التنقل الرئيسي">
          {items.map((item) => {
            const isActive = activeKey === item.key;
            const className = `app-navbar__link app-navbar__link--${item.key}${
              isActive ? " is-active" : ""
            }`;

            if (item.disabled) {
              return (
                <span
                  key={item.key}
                  className={className}
                  aria-disabled="true"
                >
                  {item.label}
                </span>
              );
            }

            return (
              <NavLink
                key={item.key}
                to={item.to}
                end={item.end}
                className={() => className}
                aria-current={isActive ? "page" : undefined}
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
