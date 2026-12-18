import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar.jsx";
import { DEMO_CITIES } from "../../data/locations.js";
import {
  ACCOUNT_TYPES,
  createEmptyMember,
  MAX_MEMBERS,
  readProviderProfile,
  saveProviderProfile,
  SPECIALTIES,
} from "../../data/providerProfileStorage.js";
import "./ProviderProfile.css";

function RequiredMark() {
  return (
    <span className="pp__req" aria-hidden="true">
      *
    </span>
  );
}

function SpecialtyChip({ specialty, selected, onToggle }) {
  return (
    <button
      type="button"
      className={`pp__chip${selected ? " is-selected" : ""}`}
      aria-pressed={selected}
      onClick={() => onToggle(specialty.id)}
    >
      {selected ? <span className="pp__chip-check">✓</span> : null}
      <span>{specialty.label}</span>
    </button>
  );
}

export default function ProviderProfile() {
  const navigate = useNavigate();
  const [form, setForm] = useState(readProviderProfile);
  const [savedFlash, setSavedFlash] = useState(false);
  const [specialtyError, setSpecialtyError] = useState(false);

  const isWorkshop = form.accountType === "workshop";

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const setAccountType = (accountType) => {
    setSpecialtyError(false);
    setForm((prev) => ({ ...prev, accountType }));
  };

  const setMemberCount = (nextCount) => {
    const count = Math.min(MAX_MEMBERS, Math.max(1, nextCount));
    setForm((prev) => {
      const members = [...prev.members];
      while (members.length < count) members.push(createEmptyMember());
      return { ...prev, members: members.slice(0, count) };
    });
  };

  const addMember = () => {
    setMemberCount(form.members.length + 1);
  };

  const updateMember = (index, key, value) => {
    setForm((prev) => {
      const members = prev.members.map((member, i) =>
        i === index ? { ...member, [key]: value } : member,
      );
      return { ...prev, members };
    });
  };

  const toggleOwnerSpecialty = (specialtyId) => {
    setSpecialtyError(false);
    setForm((prev) => {
      const has = prev.specialties.includes(specialtyId);
      const specialties = has
        ? prev.specialties.filter((id) => id !== specialtyId)
        : [...prev.specialties, specialtyId];
      return {
        ...prev,
        specialties,
        customSpecialty:
          specialtyId === "other" && has ? "" : prev.customSpecialty,
      };
    });
  };

  const toggleMemberSpecialty = (index, specialtyId) => {
    setSpecialtyError(false);
    setForm((prev) => {
      const members = prev.members.map((member, i) => {
        if (i !== index) return member;
        const has = member.specialties.includes(specialtyId);
        const specialties = has
          ? member.specialties.filter((id) => id !== specialtyId)
          : [...member.specialties, specialtyId];
        return {
          ...member,
          specialties,
          customSpecialty:
            specialtyId === "other" && has ? "" : member.customSpecialty,
        };
      });
      return { ...prev, members };
    });
  };

  const handleCancel = () => {
    setForm(readProviderProfile());
    setSavedFlash(false);
    setSpecialtyError(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const formEl = event.currentTarget;
    if (!formEl.reportValidity()) return;

    if (!isWorkshop && form.specialties.length === 0) {
      setSpecialtyError(true);
      formEl
        .querySelector(".pp__card--individual .pp__chips")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (isWorkshop) {
      const missingSpecialty = form.members.some(
        (member) => member.specialties.length === 0,
      );
      if (missingSpecialty) {
        setSpecialtyError(true);
        formEl
          .querySelector(".pp__member .pp__chips")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
    }

    saveProviderProfile({
      ...form,
      accountType: form.accountType,
      workshopName: isWorkshop ? form.workshopName : "",
      members: isWorkshop ? form.members : [createEmptyMember()],
      specialties: isWorkshop ? [] : form.specialties,
      customSpecialty: isWorkshop ? "" : form.customSpecialty,
    });
    setSavedFlash(true);
    navigate("/provider/home");
  };

  return (
    <main className="provider-profile">
      <div className="provider-profile__scaler">
        <div className="provider-profile__frame">
          <Navbar variant="provider" activeKey="personal" />

          <h1 className="pp__title">المعلومات الشخصية</h1>
          <p className="pp__subtitle">
            أدخل معلوماتك لنستطيع التواصل معك بوضوح
          </p>

          <form className="pp__form" onSubmit={handleSubmit} noValidate>
            <div
              className="pp__account-type"
              role="group"
              aria-label="نوع مقدم الخدمة"
            >
              {ACCOUNT_TYPES.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  className={`pp__account-type-btn${
                    form.accountType === type.id ? " is-active" : ""
                  }`}
                  aria-pressed={form.accountType === type.id}
                  onClick={() => setAccountType(type.id)}
                >
                  {type.label}
                </button>
              ))}
            </div>

            <div className="pp__columns">
              {isWorkshop ? (
                <section
                  className="pp__card pp__card--workshop"
                  aria-labelledby="pp-workshop-title"
                >
                  <div className="pp__workshop-head">
                    <button
                      type="button"
                      className="pp__add-member"
                      onClick={addMember}
                      disabled={form.members.length >= MAX_MEMBERS}
                    >
                      + إضافة فرد
                    </button>
                    <div className="pp__workshop-titles">
                      <h2 id="pp-workshop-title" className="pp__card-title">
                        معلومات الورشة والفريق
                      </h2>
                      <p className="pp__card-desc">
                        لصاحب الورشة: أضف أفراد فريقك وحدد خدمات كل فرد.
                      </p>
                    </div>
                  </div>

                  <div className="pp__workshop-meta">
                    <div className="pp__field pp__field--counter">
                      <label className="pp__label" htmlFor="member-count">
                        عدد الأفراد <RequiredMark />
                      </label>
                      <div
                        className="pp__counter"
                        role="group"
                        aria-label="عدد الأفراد"
                      >
                        <button
                          type="button"
                          className="pp__counter-btn"
                          aria-label="إنقاص"
                          onClick={() =>
                            setMemberCount(form.members.length - 1)
                          }
                          disabled={form.members.length <= 1}
                        >
                          −
                        </button>
                        <span id="member-count" className="pp__counter-value">
                          {form.members.length}
                        </span>
                        <button
                          type="button"
                          className="pp__counter-btn"
                          aria-label="زيادة"
                          onClick={() =>
                            setMemberCount(form.members.length + 1)
                          }
                          disabled={form.members.length >= MAX_MEMBERS}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="pp__field pp__field--workshop-name">
                      <label className="pp__label" htmlFor="workshopName">
                        اسم الورشة <RequiredMark />
                      </label>
                      <input
                        id="workshopName"
                        name="workshopName"
                        className="pp__control"
                        type="text"
                        placeholder="أدخل اسم الورشة"
                        required
                        value={form.workshopName}
                        onChange={(e) =>
                          updateField("workshopName", e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div className="pp__members">
                    {form.members.map((member, index) => {
                      const showOther = member.specialties.includes("other");
                      return (
                        <div
                          key={`member-${index}`}
                          className={`pp__member${
                            showOther ? " has-other" : ""
                          }`}
                        >
                          <div className="pp__member-row">
                            <div className="pp__field pp__field--member-phone">
                              <label
                                className="pp__label"
                                htmlFor={`member-phone-${index}`}
                              >
                                رقم الهاتف
                              </label>
                              <input
                                id={`member-phone-${index}`}
                                className="pp__control"
                                type="tel"
                                inputMode="tel"
                                placeholder="09XX XXX XXX"
                                maxLength={10}
                                value={member.phone}
                                onChange={(e) =>
                                  updateMember(index, "phone", e.target.value)
                                }
                              />
                            </div>

                            <div className="pp__field pp__field--member-name">
                              <label
                                className="pp__label"
                                htmlFor={`member-name-${index}`}
                              >
                                اسم الفرد <RequiredMark />
                              </label>
                              <input
                                id={`member-name-${index}`}
                                className="pp__control"
                                type="text"
                                placeholder="أدخل الاسم الكامل"
                                required
                                value={member.name}
                                onChange={(e) =>
                                  updateMember(index, "name", e.target.value)
                                }
                              />
                            </div>

                            <div className="pp__member-badge">
                              <span className="pp__member-badge-label">
                                الفرد
                              </span>
                              <span className="pp__member-badge-num">
                                {index + 1}
                              </span>
                            </div>
                          </div>

                          <div className="pp__specialty-block">
                            <p className="pp__label">
                              الاختصاصات <RequiredMark />
                            </p>
                            <div
                              className="pp__chips"
                              role="group"
                              aria-label={`اختصاصات الفرد ${index + 1}`}
                            >
                              {SPECIALTIES.map((specialty) => (
                                <SpecialtyChip
                                  key={specialty.id}
                                  specialty={specialty}
                                  selected={member.specialties.includes(
                                    specialty.id,
                                  )}
                                  onToggle={(id) =>
                                    toggleMemberSpecialty(index, id)
                                  }
                                />
                              ))}
                            </div>
                            {showOther ? (
                              <input
                                className="pp__control pp__control--other"
                                type="text"
                                placeholder="أدخل الاختصاص"
                                aria-label={`اختصاص مخصص للفرد ${index + 1}`}
                                value={member.customSpecialty}
                                onChange={(e) =>
                                  updateMember(
                                    index,
                                    "customSpecialty",
                                    e.target.value,
                                  )
                                }
                              />
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <p className="pp__members-hint">
                    يمكن اختيار أكثر من اختصاص لكل فرد.
                  </p>
                  {specialtyError ? (
                    <p className="pp__field-error" role="alert">
                      اختر اختصاصاً واحداً على الأقل لكل فرد.
                    </p>
                  ) : null}
                </section>
              ) : (
                <section
                  className="pp__card pp__card--workshop pp__card--individual"
                  aria-labelledby="pp-skills-title"
                >
                  <div className="pp__individual-head">
                    <h2 id="pp-skills-title" className="pp__card-title">
                      اختصاصاتك وخدماتك
                    </h2>
                    <p className="pp__card-desc">
                      كعامل مفرد: حدد الخدمات التي تقدّمها ليتواصل معك
                      المستفيدون المناسبون.
                    </p>
                  </div>

                  <div className="pp__specialty-block">
                    <p className="pp__label">
                      الاختصاصات <RequiredMark />
                    </p>
                    <div
                      className="pp__chips"
                      role="group"
                      aria-label="اختصاصاتك"
                    >
                      {SPECIALTIES.map((specialty) => (
                        <SpecialtyChip
                          key={specialty.id}
                          specialty={specialty}
                          selected={form.specialties.includes(specialty.id)}
                          onToggle={toggleOwnerSpecialty}
                        />
                      ))}
                    </div>
                    {form.specialties.includes("other") ? (
                      <input
                        className="pp__control pp__control--other"
                        type="text"
                        placeholder="أدخل الاختصاص"
                        aria-label="اختصاص مخصص"
                        value={form.customSpecialty}
                        onChange={(e) =>
                          updateField("customSpecialty", e.target.value)
                        }
                      />
                    ) : null}
                  </div>

                  <p className="pp__members-hint">
                    يمكن اختيار أكثر من اختصاص.
                  </p>
                  {specialtyError && form.specialties.length === 0 ? (
                    <p className="pp__field-error" role="alert">
                      اختر اختصاصاً واحداً على الأقل.
                    </p>
                  ) : null}
                </section>
              )}

              <section
                className="pp__card pp__card--basics"
                aria-labelledby="pp-basics-title"
              >
                <h2 id="pp-basics-title" className="pp__card-title">
                  بياناتك الأساسية
                </h2>

                <div className="pp__field">
                  <label className="pp__label" htmlFor="fullName">
                    الاسم الكامل <RequiredMark />
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    className="pp__control"
                    type="text"
                    placeholder="أدخل اسمك الكامل"
                    autoComplete="name"
                    required
                    value={form.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                  />
                </div>

                <div className="pp__field">
                  <label className="pp__label" htmlFor="phone">
                    رقم الهاتف <RequiredMark />
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    className="pp__control"
                    type="tel"
                    inputMode="tel"
                    placeholder="09XX XXX XXX"
                    autoComplete="tel"
                    maxLength={10}
                    required
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                  />
                </div>

                <div className="pp__row">
                  <div className="pp__field">
                    <label className="pp__label" htmlFor="area">
                      المنطقة
                    </label>
                    <input
                      id="area"
                      name="area"
                      className="pp__control"
                      type="text"
                      placeholder="أدخل المنطقة"
                      value={form.area}
                      onChange={(e) => updateField("area", e.target.value)}
                    />
                  </div>

                  <div className="pp__field">
                    <label className="pp__label" htmlFor="city">
                      المدينة <RequiredMark />
                    </label>
                    <div className="pp__select-wrap">
                      <select
                        id="city"
                        name="city"
                        className={`pp__control pp__control--select${
                          form.city ? " has-value" : ""
                        }`}
                        required
                        value={form.city}
                        onChange={(e) => updateField("city", e.target.value)}
                      >
                        <option value="" disabled>
                          اختر المدينة
                        </option>
                        {DEMO_CITIES.map((city) => (
                          <option key={city.id} value={city.id}>
                            {city.label}
                          </option>
                        ))}
                      </select>
                      <span className="pp__chevron" aria-hidden="true">
                        ⌄
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pp__field">
                  <label className="pp__label" htmlFor="profession">
                    المهنة
                  </label>
                  <input
                    id="profession"
                    name="profession"
                    className="pp__control"
                    type="text"
                    placeholder="سباكة، دهان.. إلخ"
                    value={form.profession}
                    onChange={(e) => updateField("profession", e.target.value)}
                  />
                </div>

                <div className="pp__field">
                  <label className="pp__label" htmlFor="address">
                    العنوان التفصيلي
                  </label>
                  <input
                    id="address"
                    name="address"
                    className="pp__control"
                    type="text"
                    placeholder="الشارع، الحي، أقرب نقطة دالة"
                    value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                  />
                </div>
              </section>
            </div>

            <div className="pp__actions">
              <button type="submit" className="pp__btn pp__btn--save">
                حفظ المعلومات
              </button>
              <button
                type="button"
                className="pp__btn pp__btn--cancel"
                onClick={handleCancel}
              >
                إلغاء
              </button>
              <p className="pp__privacy">
                تُستخدم معلومات التواصل لتنسيق طلبات الخدمات فقط.
              </p>
            </div>
          </form>

          {savedFlash ? (
            <p className="pp__flash" role="status">
              تم حفظ البيانات
            </p>
          ) : null}
        </div>
      </div>
    </main>
  );
}
