/* @ds-bundle: {"format": 4, "namespace": "DIA", "components": [{"name": "Icon"}, {"name": "Button"}, {"name": "IconButton"}, {"name": "ContactActions"}, {"name": "TextField"}, {"name": "Select"}, {"name": "Chip"}, {"name": "Switch"}, {"name": "Checkbox"}, {"name": "StatusPill"}, {"name": "Stepper"}, {"name": "PhoneCodeInput"}, {"name": "SlotPicker"}, {"name": "ReasonChooser"}, {"name": "Motif"}, {"name": "PropertyCard"}, {"name": "SearchBar"}, {"name": "Sheet"}, {"name": "FiltersDrawer"}, {"name": "PhotoGallery"}, {"name": "DataTable"}, {"name": "VisitSummary"}, {"name": "EmptyState"}, {"name": "OfflineBanner"}, {"name": "Toast"}, {"name": "Skeleton"}, {"name": "TopBar"}, {"name": "Sidebar"}, {"name": "BottomBar"}, {"name": "SettingsNav"}, {"name": "PropertyForm"}, {"name": "SystemPage"}, {"name": "PasswordField"}, {"name": "AuthCard"}, {"name": "LegalPage"}, {"name": "ConsentBanner"}, {"name": "InstallPrompt"}, {"name": "PageHeader"}, {"name": "StatCard"}, {"name": "Tabs"}, {"name": "SegmentedControl"}, {"name": "SearchField"}, {"name": "Pagination"}, {"name": "Menu"}, {"name": "Avatar"}, {"name": "Banner"}, {"name": "Timeline"}, {"name": "DescriptionList"}, {"name": "DeadlineTag"}, {"name": "NotificationItem"}, {"name": "PermissionMatrix"}, {"name": "CopyField"}, {"name": "MessagePreview"}, {"name": "Calendar"}, {"name": "WeekCalendar"}, {"name": "SiteHeader"}, {"name": "SiteFooter"}, {"name": "Hero"}, {"name": "BookingCard"}, {"name": "PriceBreakdown"}, {"name": "FeatureList"}, {"name": "PhotoUploader"}, {"name": "ReorderList"}, {"name": "FormSection"}, {"name": "FormActions"}, {"name": "ChecklistCard"}, {"name": "VisitModeChooser"}, {"name": "DetailHeader"}]} */
var DIA = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key2 of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key2) && key2 !== except)
          __defProp(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/main.jsx
  var main_exports = {};
  __export(main_exports, {
    AuthCard: () => AuthCard,
    Avatar: () => Avatar,
    Banner: () => Banner,
    BookingCard: () => BookingCard,
    BottomBar: () => BottomBar,
    Button: () => Button,
    Calendar: () => Calendar,
    Checkbox: () => Checkbox,
    Chip: () => Chip,
    ConsentBanner: () => ConsentBanner,
    ContactActions: () => ContactActions,
    CopyField: () => CopyField,
    DataTable: () => DataTable,
    DeadlineTag: () => DeadlineTag,
    DescriptionList: () => DescriptionList,
    EmptyState: () => EmptyState,
    FeatureList: () => FeatureList,
    FiltersDrawer: () => FiltersDrawer,
    Hero: () => Hero,
    Icon: () => Icon,
    IconButton: () => IconButton,
    InstallPrompt: () => InstallPrompt,
    LegalPage: () => LegalPage,
    Menu: () => Menu,
    MessagePreview: () => MessagePreview,
    Motif: () => Motif,
    NotificationItem: () => NotificationItem,
    OfflineBanner: () => OfflineBanner,
    PageHeader: () => PageHeader,
    Pagination: () => Pagination,
    PasswordField: () => PasswordField,
    PermissionMatrix: () => PermissionMatrix,
    PhoneCodeInput: () => PhoneCodeInput,
    PhotoGallery: () => PhotoGallery,
    PhotoPlaceholder: () => PhotoPlaceholder,
    PhotoUploader: () => PhotoUploader,
    PriceBreakdown: () => PriceBreakdown,
    PropertyCard: () => PropertyCard,
    PropertyForm: () => PropertyForm,
    ReasonChooser: () => ReasonChooser,
    ReorderList: () => ReorderList,
    FormSection: () => FormSection,
    FormActions: () => FormActions,
    ChecklistCard: () => ChecklistCard,
    VisitModeChooser: () => VisitModeChooser,
    DetailHeader: () => DetailHeader,
    SearchBar: () => SearchBar,
    SearchField: () => SearchField,
    SegmentedControl: () => SegmentedControl,
    Select: () => Select,
    SettingsNav: () => SettingsNav,
    Sheet: () => Sheet,
    Sidebar: () => Sidebar,
    SiteFooter: () => SiteFooter,
    SiteHeader: () => SiteHeader,
    Skeleton: () => Skeleton,
    SlotPicker: () => SlotPicker,
    StatCard: () => StatCard,
    StatusPill: () => StatusPill,
    Stepper: () => Stepper,
    Switch: () => Switch,
    SystemPage: () => SystemPage,
    Tabs: () => Tabs,
    TextField: () => TextField,
    Thumb: () => Thumb,
    Timeline: () => Timeline,
    Toast: () => Toast,
    TopBar: () => TopBar,
    VisitSummary: () => VisitSummary,
    WeekCalendar: () => WeekCalendar,
    fcfa: () => fcfa
  });

  // src/dia.jsx
  var React = window.React;
  var { useState, useRef, useEffect } = React;
  var h = React.createElement;
  var cx = (...a) => a.filter(Boolean).join(" ");
  var ICONS = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    pin: '<path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z"/><circle cx="12" cy="11" r="2.2"/>',
    bed: '<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
    bath: '<path d="M4 12h16v2a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-2ZM6 12V6a2 2 0 0 1 3.5-1.3M7 18l-1 2M17 18l1 2"/>',
    area: '<path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M8 3.5v4M16 3.5v4M4 10h16"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    phone: '<path d="M6.6 4h2.7l1.4 3.8-1.8 1.2a11 11 0 0 0 5.3 5.3l1.2-1.8L19 14v2.7a2 2 0 0 1-2.2 2A14.5 14.5 0 0 1 4.6 6.2 2 2 0 0 1 6.6 4Z"/>',
    message: '<path d="M5 18.5 6 15a7.5 7.5 0 1 1 3 3l-4 .5Z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    "chevron-right": '<path d="m9.5 6 6 6-6 6"/>',
    "chevron-left": '<path d="m14.5 6-6 6 6 6"/>',
    "chevron-down": '<path d="m6 9.5 6 6 6-6"/>',
    home: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-8Z"/>',
    list: '<path d="M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01"/>',
    user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    bell: '<path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 1.5h-15L6 16.5ZM10 20a2 2 0 0 0 4 0"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
    "wifi-off": '<path d="M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 12.8a10 10 0 0 1 3-2M19 12.8a10 10 0 0 0-6-2.8M2 9a15 15 0 0 1 4-2.6M22 9a15 15 0 0 0-8.3-3.9"/><path d="M12 19.5h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    photo: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/>',
    building: '<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 8h2M13 8h2M9 12h2M13 12h2M10 20.5v-4h4v4"/>',
    key: '<circle cx="8" cy="15" r="3.5"/><path d="m10.5 12.5 8-8M15 8l2.5 2.5"/>',
    "arrow-right": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    edit: '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1Z"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="3"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
    upload: '<path d="M12 16V5M7.5 9.5 12 5l4.5 4.5M5 16v2.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V16"/>',
    trash: '<path d="M5 7h14M10 7V5h4v2M7 7l.8 12h8.4L17 7M10.5 11v5M13.5 11v5"/>',
    more: '<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
    "eye-off": '<path d="M3 3l18 18M10 6a9 9 0 0 1 2-.5c6 0 9.500 6.500 9.500 6.500a15 15 0 0 1-3 3.800M6.300 7.500A15 15 0 0 0 2.500 12S6 18.500 12 18.500c1.500 0 2.800-.4 4-1M9.800 9.800a2.800 2.800 0 0 0 4 4"/>',
    lock: '<rect x="5" y="10.5" width="14" height="9.500" rx="3"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>',
    download: '<path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 17v1.500A1.500 1.500 0 0 0 6.500 20h11a1.500 1.500 0 0 0 1.500-1.500V17"/>',
    share: '<path d="M12 15V4M8 7.500 12 4l4 3.500M6 11H5.500A1.500 1.500 0 0 0 4 12.500v6A1.500 1.500 0 0 0 5.500 20h13a1.500 1.500 0 0 0 1.500-1.500v-6A1.500 1.500 0 0 0 18.500 11H18"/>',
    "arrow-left": '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    "chevron-up": '<path d="m6 14.500 6-6 6 6"/>',
    "arrow-up": '<path d="M12 19V5M6 11l6-6 6 6"/>',
    "arrow-down": '<path d="M12 5v14M18 13l-6 6-6-6"/>',
    smartphone: '<rect x="7" y="3" width="10" height="18" rx="3"/><path d="M11 18h2"/>',
    refresh: '<path d="M19 8a7.500 7.500 0 0 0-13.200-1.500M5 4v3h3M5 16a7.500 7.500 0 0 0 13.200 1.500M19 20v-3h-3"/>',
    globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c2.500 2.500 3.500 5.500 3.500 8.500s-1 6-3.500 8.500c-2.500-2.500-3.500-5.500-3.500-8.500s1-6 3.500-8.500Z"/>',
    file: '<path d="M7 3.500h6.500L18 8v11a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 6 19V5A1.500 1.500 0 0 1 7.500 3.500Z"/><path d="M13 3.500V8h4.500"/>',
    tool: '<path d="M14.500 6.500a4 4 0 0 0 4.800 5l-8.800 8.800a2 2 0 0 1-3-3L16.300 8.500"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    card: '<rect x="3.500" y="5.500" width="17" height="13" rx="3"/><path d="M3.500 10h17"/>',
    dot: '<circle cx="12" cy="12" r="6"/>',
    minus: '<path d="M5 12h14"/>',
    alert: '<path d="M12 4 3 19.5h18L12 4Z"/><path d="M12 10v4.5M12 17.2h.01"/>'
  };
  function Icon({ name, size = 20, strokeWidth = 1.75, className, title, ...rest }) {
    return h("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth, strokeLinecap: "round", strokeLinejoin: "round", className, role: title ? "img" : void 0, "aria-label": title, "aria-hidden": title ? void 0 : true, focusable: "false", dangerouslySetInnerHTML: { __html: ICONS[name] || "" }, ...rest });
  }
  Icon.names = Object.keys(ICONS);
  function Button({ variant = "primary", size = "md", icon, iconRight, loading, full, className, children, ...rest }) {
    return h(
      "button",
      { className: cx("dia-btn", "dia-btn--" + variant, size !== "md" && "dia-btn--" + size, full && "dia-btn--full", className), "aria-busy": loading || void 0, disabled: rest.disabled || loading, ...rest },
      loading ? h("span", { className: "dia-spin", "aria-hidden": true }) : icon && h(Icon, { name: icon, size: 18 }),
      children,
      iconRight && !loading && h(Icon, { name: iconRight, size: 18 })
    );
  }
  function IconButton({ icon, label, raised, className, ...rest }) {
    return h("button", { className: cx("dia-iconbtn", raised && "dia-iconbtn--raised", className), "aria-label": label, title: label, ...rest }, h(Icon, { name: icon }));
  }
  function ContactActions({ phone, whatsapp, size = "md", message }) {
    const tel = phone ? "tel:" + phone.replace(/[^\d+]/g, "") : void 0;
    const wa = whatsapp ? "https://wa.me/" + whatsapp.replace(/\D/g, "") + (message ? "?text=" + encodeURIComponent(message) : "") : void 0;
    const c = cx("dia-btn", "dia-btn--secondary", size !== "md" && "dia-btn--" + size);
    return h("div", { className: "dia-contact" }, h("a", { className: c, href: tel }, h(Icon, { name: "phone", size: 18 }), "Appeler"), h("a", { className: c, href: wa, target: "_blank", rel: "noopener" }, h(Icon, { name: "message", size: 18 }), "\xC9crire sur WhatsApp"));
  }
  function TextField({ label, hint, error, prefix, suffix, multiline, id, className, ...rest }) {
    const uid = id || "f" + (label || "").replace(/\W/g, "");
    const El = multiline ? "textarea" : "input";
    return h(
      "div",
      { className: cx("dia-field", className) },
      label && h("label", { htmlFor: uid }, label),
      h("div", { className: cx("dia-control", error && "dia-control--error") }, prefix && h("span", { className: "dia-affix" }, prefix), h(El, { id: uid, "aria-invalid": !!error || void 0, "aria-describedby": hint || error ? uid + "-d" : void 0, ...rest }), suffix && h("span", { className: "dia-affix" }, suffix)),
      (error || hint) && h("div", { id: uid + "-d", className: error ? "dia-err" : "dia-hint" }, error && h(Icon, { name: "alert", size: 16 }), error || hint)
    );
  }
  function Select({ label, options = [], hint, id, ...rest }) {
    const uid = id || "s" + (label || "").replace(/\W/g, "");
    return h(
      "div",
      { className: "dia-field" },
      label && h("label", { htmlFor: uid }, label),
      h("div", { className: "dia-control" }, h("select", { id: uid, ...rest }, options.map((o) => h("option", { key: o.value ?? o, value: o.value ?? o }, o.label ?? o))), h(Icon, { name: "chevron-down", size: 18 })),
      hint && h("div", { className: "dia-hint" }, hint)
    );
  }
  function Chip({ selected, count, children, ...rest }) {
    return h("button", { type: "button", className: "dia-chip", "aria-pressed": !!selected, ...rest }, selected && h(Icon, { name: "check", size: 16 }), children, count != null && h("span", { style: { opacity: 0.8 } }, count));
  }
  function Switch({ checked, defaultChecked = false, onChange, label }) {
    const [v, setV] = useState(defaultChecked);
    const on = checked ?? v;
    return h("div", { className: "dia-row" }, h("span", null, label), h("button", { type: "button", role: "switch", className: "dia-switch", "aria-checked": on, "aria-label": label, onClick: () => {
      setV(!on);
      onChange && onChange(!on);
    } }));
  }
  function Checkbox({ label, ...rest }) {
    return h("label", { className: "dia-check", style: { position: "relative" } }, h("input", { type: "checkbox", ...rest }), h("span", { className: "dia-check__box" }, h(Icon, { name: "check", size: 16, strokeWidth: 2.5 })), label);
  }
  var TONES = { neutral: null, info: "info", positive: "check", attention: "clock", negative: "x" };
  function StatusPill({ tone = "neutral", children, className }) {
    const ic = TONES[tone];
    return h("span", { className: cx("dia-pill", "dia-pill--" + tone, className) }, ic && h(Icon, { name: ic === "info" ? "info" : ic, size: 14, strokeWidth: 2.25 }), children);
  }
  function Stepper({ steps = [], current = 0 }) {
    return h("ol", { className: "dia-steps", "aria-label": "Progression" }, steps.map((s, i) => h(
      "li",
      { key: s, className: cx("dia-step", i < current && "dia-step--done", i === current && "dia-step--current"), "aria-current": i === current ? "step" : void 0 },
      h("span", { className: "dia-step__dot" }, i < current ? h(Icon, { name: "check", size: 16, strokeWidth: 2.5 }) : i + 1),
      s
    )));
  }
  function PhoneCodeInput({ step = "phone", prefix = "+228", digits = 6, phone = "", onSubmit, onResend, resendIn }) {
    const [vals, setVals] = useState(Array(digits).fill(""));
    const refs = useRef([]);
    const set = (i, v) => {
      const d = v.replace(/\D/g, "").slice(-1);
      const n = vals.slice();
      n[i] = d;
      setVals(n);
      if (d && i < digits - 1) refs.current[i + 1]?.focus();
      if (n.every(Boolean)) onSubmit && onSubmit(n.join(""));
    };
    if (step === "phone") return h(TextField, { label: "Num\xE9ro de t\xE9l\xE9phone", prefix, inputMode: "tel", autoComplete: "tel-national", placeholder: "90 12 34 56", hint: "Nous vous envoyons un code par SMS." });
    return h(
      "div",
      { className: "dia-field" },
      h("span", { className: "dia-label" }, "Code re\xE7u par SMS"),
      h("div", { className: "dia-code", role: "group", "aria-label": "Code \xE0 " + digits + " chiffres" }, vals.map((v, i) => h("input", { key: i, ref: (el) => refs.current[i] = el, value: v, inputMode: "numeric", autoComplete: i === 0 ? "one-time-code" : "off", maxLength: 1, "aria-label": "Chiffre " + (i + 1), onChange: (e) => set(i, e.target.value), onKeyDown: (e) => {
        if (e.key === "Backspace" && !v && i > 0) refs.current[i - 1]?.focus();
      } }))),
      h("div", { className: "dia-hint" }, "Envoy\xE9 au " + prefix + " " + phone + ". ", resendIn ? "Renvoyer dans " + resendIn + " s" : h("button", { type: "button", className: "dia-btn dia-btn--ghost dia-btn--sm", onClick: onResend }, "Renvoyer le code"))
    );
  }
  function SlotPicker({ days = [], defaultValue, value, onChange }) {
    const [v, setV] = useState(defaultValue || {});
    const cur = value || v;
    const day = days.find((d) => d.id === cur.day) || days[0];
    const pick = (patch) => {
      const n = { ...cur, ...patch };
      setV(n);
      onChange && onChange(n);
    };
    return h(
      "div",
      { className: "dia-field" },
      h("span", { className: "dia-label" }, "Jour et heure de la visite"),
      h("div", { className: "dia-days", role: "group", "aria-label": "Jour" }, days.map((d) => h("button", { key: d.id, type: "button", className: "dia-day", "aria-pressed": day && d.id === day.id, onClick: () => pick({ day: d.id, slot: null }) }, d.dow, h("b", null, d.date), d.month))),
      day && h("div", { className: "dia-slots", role: "group", "aria-label": "Heure" }, day.slots.map((s) => h("button", { key: s.t, type: "button", className: "dia-slot", disabled: s.taken, "aria-pressed": cur.slot === s.t && day.id === (cur.day || days[0].id), onClick: () => pick({ day: day.id, slot: s.t }) }, s.t)))
    );
  }
  function ReasonChooser({ legend, options = [], name = "motif", defaultValue, onChange }) {
    const [v, setV] = useState(defaultValue);
    return h(
      "fieldset",
      { style: { border: 0, padding: 0, margin: 0 } },
      legend && h("legend", { className: "dia-label", style: { font: "600 14px/18px var(--font-sans)", marginBottom: 12, padding: 0 } }, legend),
      h("div", { className: "dia-choices" }, options.map((o) => h("label", { key: o.value, className: "dia-choice" }, h("input", { type: "radio", name, value: o.value, checked: v === o.value, onChange: () => {
        setV(o.value);
        onChange && onChange(o.value);
      } }), h("span", { className: "dia-choice__r" }), h("span", null, h("b", null, o.label), o.hint && h("span", { className: "dia-hint" }, o.hint)))))
    );
  }
  function Motif({ palette = ["var(--brand)", "var(--terre)", "var(--ochre)", "var(--surface-100)"], variant = "discs", ...rest }) {
    const [a, b, c, d] = palette;
    const tile = variant === "quarters" ? [h("rect", { key: 0, width: 80, height: 80, fill: a }), h("path", { key: 1, d: "M0 80A80 80 0 0 1 80 0v80Z", fill: b }), h("path", { key: 2, d: "M0 80A40 40 0 0 1 40 40v40Z", fill: c })] : [h("rect", { key: 0, width: 80, height: 80, fill: a }), h("circle", { key: 1, cx: 40, cy: 40, r: 34, fill: c }), h("circle", { key: 2, cx: 40, cy: 40, r: 24, fill: b }), h("circle", { key: 3, cx: 40, cy: 40, r: 14, fill: d }), h("circle", { key: 4, cx: 40, cy: 40, r: 5, fill: a })];
    const id = "mt" + variant + palette.join("").replace(/\W/g, "").slice(0, 24);
    return h("svg", { className: "dia-motif", preserveAspectRatio: "xMidYMid slice", "aria-hidden": true, ...rest }, h("defs", null, h("pattern", { id, width: 80, height: 80, patternUnits: "userSpaceOnUse" }, tile)), h("rect", { width: "100%", height: "100%", fill: "url(#" + id + ")" }));
  }
  function PhotoPlaceholder({ kind = "villa" }) {
    const r = (a) => h("rect", a);
    const base = [r({ key: "sky", width: 400, height: 300, fill: "var(--brand-tint)" }), h("circle", { key: "sun", cx: 330, cy: 64, r: 30, fill: "var(--ochre)" }), r({ key: "gr", y: 214, width: 400, height: 86, fill: "var(--surface-200)" })];
    let art;
    if (kind === "appartement") {
      const win = [];
      for (let c = 0; c < 3; c++) for (let w = 0; w < 5; w++) win.push(r({ key: c + "-" + w, x: 150 + c * 42, y: 64 + w * 30, width: 26, height: 18, rx: 4, fill: (c + w) % 4 === 1 ? "var(--ochre)" : "var(--brand-tint)" }));
      art = [r({ key: "l", x: 56, y: 126, width: 78, height: 118, rx: 8, fill: "var(--line-strong)", opacity: 0.55 }), r({ key: "c", x: 136, y: 40, width: 140, height: 204, rx: 10, fill: "var(--surface-raised)" }), ...win, r({ key: "rr", x: 284, y: 102, width: 70, height: 142, rx: 8, fill: "var(--terre)" }), r({ key: "d", x: 192, y: 214, width: 28, height: 30, rx: 6, fill: "var(--brand)" })];
    } else if (kind === "terrain") {
      const posts = [];
      for (let k = 0; k < 7; k++) posts.push(r({ key: "p" + k, x: 40 + k * 52, y: 176, width: 8, height: 52, rx: 3, fill: "var(--line-strong)" }));
      art = [h("path", { key: "hill", d: "M0 214 Q120 150 240 190 T400 170 V214Z", fill: "var(--positive-tint)" }), r({ key: "r1", x: 36, y: 192, width: 330, height: 6, rx: 3, fill: "var(--line-strong)" }), r({ key: "r2", x: 36, y: 212, width: 330, height: 6, rx: 3, fill: "var(--line-strong)" }), ...posts, r({ key: "tk", x: 296, y: 120, width: 9, height: 70, rx: 4, fill: "var(--terre)" }), h("circle", { key: "tl", cx: 300, cy: 112, r: 36, fill: "var(--positive)" })];
    } else {
      art = [r({ key: "tk", x: 46, y: 140, width: 9, height: 92, rx: 4, fill: "var(--terre)" }), h("circle", { key: "tl", cx: 50, cy: 132, r: 34, fill: "var(--positive)" }), r({ key: "b", x: 96, y: 128, width: 226, height: 108, rx: 8, fill: "var(--surface-raised)" }), h("path", { key: "ro", d: "M82 136 200 66 336 136Z", fill: "var(--terre)" }), r({ key: "dr", x: 182, y: 172, width: 40, height: 64, rx: 6, fill: "var(--brand)" }), r({ key: "w1", x: 114, y: 160, width: 46, height: 38, rx: 7, fill: "var(--brand-tint)" }), r({ key: "w2", x: 244, y: 160, width: 46, height: 38, rx: 7, fill: "var(--ochre)" })];
    }
    return h("svg", { viewBox: "0 0 400 300", preserveAspectRatio: "xMidYMid slice", className: "dia-motif", "aria-hidden": true }, base, art);
  }
  var fcfa = (n) => new Intl.NumberFormat("fr-FR").format(n).replace(/[\u202f\u00a0 ]/g, "\xA0") + "\xA0FCFA";
  function PropertyCard({ photo, kind, title, district, city = "Lom\xE9", price, per, beds, baths, area, tag, layout = "grid", favorite, onFavorite, href, onClick }) {
    const [fav, setFav] = useState(!!favorite);
    return h(
      "article",
      { className: cx("dia-card", "dia-prop", layout === "list" && "dia-prop--list"), onClick },
      h(
        "div",
        { className: "dia-prop__photo" },
        photo ? h("img", { src: photo, alt: "", loading: "lazy" }) : h(PhotoPlaceholder, { kind }),
        tag && h("span", { className: "dia-prop__tag" }, tag),
        h("button", { type: "button", className: "dia-prop__fav", "aria-pressed": fav, "aria-label": fav ? "Retirer des favoris" : "Ajouter aux favoris", onClick: (e) => {
          e.stopPropagation();
          setFav(!fav);
          onFavorite && onFavorite(!fav);
        } }, h(Icon, { name: "heart", size: 20 }))
      ),
      h(
        "div",
        { className: "dia-prop__body" },
        h("div", { className: "dia-price" }, fcfa(price), per && h("small", null, per)),
        h("h3", { className: "dia-prop__title" }, title),
        h("div", { className: "dia-prop__where" }, h(Icon, { name: "pin", size: 16 }), district + ", " + city),
        h("div", { className: "dia-facts" }, beds != null && h("span", null, h(Icon, { name: "bed", size: 18 }), beds + " ch."), baths != null && h("span", null, h(Icon, { name: "bath", size: 18 }), baths + " sdb"), area != null && h("span", null, h(Icon, { name: "area", size: 18 }), area + " m\xB2"))
      )
    );
  }
  function SearchBar({ segments = [{ k: "O\xF9", v: "Lom\xE9" }, { k: "Quartier", v: "Tous les quartiers" }, { k: "Budget", v: "Pas de limite" }], onSearch, onSegment, compact }) {
    return h(
      "div",
      { className: cx("dia-search", compact && "dia-search--mini"), role: "search" },
      segments.map((s, i) => h("button", { key: s.k, type: "button", className: "dia-search__seg", onClick: () => onSegment && onSegment(i) }, h("span", { className: "dia-search__k" }, s.k), h("span", { className: "dia-search__v" }, s.v))),
      h("button", { type: "button", className: "dia-search__go", "aria-label": "Rechercher", onClick: onSearch }, h(Icon, { name: "search", size: 22, strokeWidth: 2.25 }))
    );
  }
  function Sheet({ open = true, variant = "sheet", title, footer, onClose, inline, children, style }) {
    const ref = useRef(null);
    useEffect(() => {
      if (!open || inline) return;
      const k = (e) => e.key === "Escape" && onClose && onClose();
      document.addEventListener("keydown", k);
      ref.current?.focus();
      return () => document.removeEventListener("keydown", k);
    }, [open, inline]);
    if (!open) return null;
    const panel = h(
      "div",
      { ref, tabIndex: -1, role: "dialog", "aria-modal": !inline || void 0, "aria-label": title, className: "dia-sheet dia-sheet--" + variant, style: { outline: "none", ...style } },
      variant === "sheet" && h("div", { className: "dia-sheet__grab" }),
      h("div", { className: "dia-sheet__head" }, h("h2", null, title), onClose && h(IconButton, { icon: "x", label: "Fermer", onClick: onClose })),
      h("div", { className: "dia-sheet__body" }, children),
      footer && h("div", { className: "dia-sheet__foot" }, footer)
    );
    return inline ? panel : h("div", { className: "dia-scrim dia-scrim--" + variant, onMouseDown: (e) => e.target === e.currentTarget && onClose && onClose() }, panel);
  }
  function FiltersDrawer({ inline, onClose, count = 128, onApply, onClear, variant = "drawer" }) {
    const [type, setType] = useState("Appartement");
    const [beds, setBeds] = useState("2");
    const types = ["Appartement", "Maison", "Villa", "Terrain", "Bureau"];
    const feats = ["Climatisation", "Parking", "Gardien", "Eau courante", "Groupe \xE9lectrog\xE8ne", "Cl\xF4tur\xE9"];
    return h(
      Sheet,
      {
        inline,
        variant,
        onClose,
        title: "Plus de filtres",
        style: inline ? { width: "100%", maxWidth: 440, maxHeight: "none" } : void 0,
        footer: [h(Button, { key: "c", variant: "ghost", onClick: onClear }, "Tout effacer"), h(Button, { key: "a", onClick: onApply }, "Afficher " + count + " r\xE9sultats")]
      },
      h("div", { className: "dia-group" }, h("div", { className: "dia-group__t" }, "Type de bien"), h("div", { className: "dia-wrap" }, types.map((t) => h(Chip, { key: t, selected: type === t, onClick: () => setType(t) }, t)))),
      h("div", { className: "dia-group" }, h("div", { className: "dia-group__t" }, "Chambres"), h("div", { className: "dia-wrap" }, ["Indiff\xE9rent", "1", "2", "3", "4+"].map((t) => h(Chip, { key: t, selected: beds === t, onClick: () => setBeds(t) }, t)))),
      h("div", { className: "dia-group" }, h("div", { className: "dia-group__t" }, "Caract\xE9ristiques"), h("div", { className: "dia-checks" }, feats.map((f, i) => h(Checkbox, { key: f, label: f, defaultChecked: i < 2 })))),
      h("div", { className: "dia-group" }, h("div", { className: "dia-group__t" }, "Budget (FCFA)"), h("div", { className: "dia-form__cols" }, h(TextField, { label: "Minimum", inputMode: "numeric", placeholder: "0", suffix: "FCFA" }), h(TextField, { label: "Maximum", inputMode: "numeric", placeholder: "150 000 000", suffix: "FCFA" })))
    );
  }
  function PhotoGallery({ photos = [], total, onOpen }) {
    const n = total ?? photos.length;
    const cell = (i) => photos[i] ? h("img", { src: photos[i], alt: "" }) : h(PhotoPlaceholder, { kind: ["villa", "appartement", "terrain"][i % 3] });
    return h(
      "div",
      { className: "dia-gal" },
      h("div", { className: "dia-gal__main" }, cell(0)),
      h("div", { className: "dia-gal__t" }, cell(1)),
      h("div", { className: "dia-gal__t" }, cell(2)),
      h("button", { type: "button", className: "dia-gal__count", onClick: onOpen }, h(Icon, { name: "photo", size: 18 }), "Voir les " + n + " photos")
    );
  }
  function Thumb({ row, size }) {
    return h("div", { className: "dia-thumb", style: size ? { width: size, height: size } : void 0 }, row.photo ? h("img", { src: row.photo, alt: "", loading: "lazy" }) : h(PhotoPlaceholder, { kind: row.kind }));
  }
  function DataTable({ columns = [], rows = [], mode = "auto", onRowClick, caption, photo }) {
    const first = columns[0];
    return h(
      "div",
      { className: cx("dia-table-wrap", "dia-table-wrap--" + mode) },
      h(
        "table",
        { className: "dia-table" },
        caption && h("caption", { style: { position: "absolute", left: -9999 } }, caption),
        h("thead", null, h("tr", null, photo && h("th", { scope: "col", style: { width: 88 } }, h("span", { style: { position: "absolute", left: -9999 } }, "Photo")), columns.map((c) => h("th", { key: c.key, scope: "col", className: c.align === "right" ? "is-right" : "" }, c.label)))),
        h("tbody", null, rows.map((r, i) => h("tr", { key: r.id ?? i, tabIndex: onRowClick ? 0 : void 0, onClick: () => onRowClick && onRowClick(r), onKeyDown: (e) => e.key === "Enter" && onRowClick && onRowClick(r) }, photo && h("td", { className: "dia-td-photo" }, h(Thumb, { row: r })), columns.map((c) => h("td", { key: c.key, className: cx(c.align === "right" && "is-right", c.num && "is-num") }, c.render ? c.render(r) : r[c.key])))))
      ),
      h("div", { className: "dia-cards" }, rows.map((r, i) => h(
        "div",
        { key: r.id ?? i, className: "dia-cards__item", onClick: () => onRowClick && onRowClick(r) },
        h("div", { className: "dia-cards__head" }, photo && h(Thumb, { row: r, size: 72 }), h("div", { className: "dia-cards__title" }, first.render ? first.render(r) : r[first.key])),
        h("div", { className: "dia-cards__rows" }, columns.slice(1).map((c) => h("div", { key: c.key, className: "dia-cards__row" }, h("span", null, c.label), h("span", null, c.render ? c.render(r) : r[c.key]))))
      )))
    );
  }
  function VisitSummary({ property, district, photo, kind, date, day, month, time, agent, reference, status, statusTone = "attention", actions }) {
    const when = date || [day, month].filter(Boolean).join(" ");
    const meta = (icon, k, v) => h("div", { className: "dia-visit__meta" }, h("span", { className: "dia-visit__ic" }, h(Icon, { name: icon, size: 18 })), h("div", null, h("div", { className: "dia-visit__k" }, k), h("div", { className: "dia-visit__v" }, v)));
    return h(
      "article",
      { className: "dia-card dia-visit" },
      h("div", { className: "dia-visit__head" }, h(Thumb, { row: { photo, kind }, size: 88 }), h("div", { className: "dia-visit__who" }, h(StatusPill, { tone: statusTone }, status), h("div", { className: "dia-visit__title" }, property), h("div", { className: "dia-prop__where" }, h(Icon, { name: "pin", size: 16 }), district))),
      h("div", { className: "dia-visit__grid" }, meta("calendar", "Date", when), meta("clock", "Heure", time), meta("user", "Agent", agent)),
      (reference || actions) && h("div", { className: "dia-visit__foot" }, reference && h("span", { className: "dia-visit__ref" }, "R\xE9f. " + reference), actions)
    );
  }
  function EmptyState({ title, text, action, variant = "discs" }) {
    return h("div", { className: "dia-empty" }, h("div", { className: "dia-empty__art" }, h(Motif, { variant })), h("h3", null, title), text && h("p", null, text), action);
  }
  function OfflineBanner({ pending = 0, online }) {
    return h("div", { className: "dia-offline", role: "status" }, h(Icon, { name: online ? "check" : "wifi-off", size: 22 }), h("div", null, online ? "Connexion r\xE9tablie" : "Vous \xEAtes hors ligne", h("small", null, online ? "Vos modifications sont envoy\xE9es." : pending ? pending + (pending > 1 ? " actions seront envoy\xE9es" : " action sera envoy\xE9e") + " d\xE8s le retour du r\xE9seau." : "Vos donn\xE9es restent consultables.")));
  }
  function Toast({ tone = "neutral", children }) {
    return h("div", { className: "dia-toast dia-toast--" + tone, role: "status" }, tone !== "neutral" && h(Icon, { name: tone === "positive" ? "check" : "alert", size: 20 }), children);
  }
  function Skeleton({ w = "100%", h: ht = 16, r }) {
    return h("div", { className: "dia-skel", "aria-hidden": true, style: { width: w, height: ht, borderRadius: r } });
  }
  function TopBar({ title, subtitle, leading, trailing }) {
    return h("header", { className: "dia-top" }, leading, h("div", { className: "dia-top__t" }, h("h1", null, title), subtitle && h("p", null, subtitle)), trailing);
  }
  function NavItems({ items, active, onSelect }) {
    return items.map((it) => h("a", { key: it.id, href: it.href || "#", className: "dia-nav-item", "aria-current": it.id === active ? "page" : void 0, onClick: (e) => {
      if (!it.href) e.preventDefault();
      onSelect && onSelect(it.id);
    } }, h(Icon, { name: it.icon, size: 22 }), it.label, it.badge != null && h("span", { className: "dia-badge" }, it.badge)));
  }
  function Sidebar({ items = [], active, onSelect, footer }) {
    return h("nav", { className: "dia-side", "aria-label": "Navigation principale" }, h("div", { className: "dia-wordmark" }, "DIA", h("i")), h(NavItems, { items, active, onSelect }), footer && h("div", { style: { marginTop: "auto" } }, footer));
  }
  function BottomBar({ items = [], active, onSelect }) {
    return h("nav", { className: "dia-bottom", "aria-label": "Navigation" }, h(NavItems, { items, active, onSelect }));
  }
  function SettingsNav({ items = [], active, onSelect }) {
    return h("nav", { className: "dia-settings", "aria-label": "R\xE9glages" }, items.map((it) => h("a", { key: it.id, href: "#", className: "dia-nav-item", "aria-current": it.id === active ? "page" : void 0, onClick: (e) => {
      e.preventDefault();
      onSelect && onSelect(it.id);
    } }, h(Icon, { name: it.icon, size: 22 }), it.label, h("span", { className: "dia-chev" }, h(Icon, { name: "chevron-right", size: 18 })))));
  }
  function PropertyForm({ values = {}, errors = {} }) {
    const [d, setD] = useState(values.description || "");
    const max = 600;
    return h(
      "form",
      { className: "dia-form", onSubmit: (e) => e.preventDefault() },
      h(TextField, { label: "Titre de l'annonce", defaultValue: values.title, error: errors.title, placeholder: "Villa 4 chambres avec jardin" }),
      h("div", { className: "dia-form__cols" }, h(Select, { label: "Type de bien", options: ["Appartement", "Maison", "Villa", "Terrain", "Bureau"], defaultValue: values.type }), h(TextField, { label: "Prix", suffix: "FCFA", inputMode: "numeric", defaultValue: values.price, placeholder: "45 000 000" })),
      h("div", { className: "dia-form__cols" }, h(TextField, { label: "Chambres", inputMode: "numeric", defaultValue: values.beds }), h(TextField, { label: "Surface", suffix: "m\xB2", inputMode: "numeric", defaultValue: values.area })),
      h(TextField, { label: "Description", multiline: true, value: d, onChange: (e) => setD(e.target.value.slice(0, max)), hint: d.length + " / " + max + " caract\xE8res" })
    );
  }
  Object.assign(Icon, {});

  // src/dia2.jsx
  var React2 = window.React;
  var { useState: useState2, useEffect: useEffect2, useRef: useRef2 } = React2;
  var h2 = React2.createElement;
  var cx2 = (...a) => a.filter(Boolean).join(" ");
  var SCENE_ICON = { notfound: "search", forbidden: "lock", error: "alert", maintenance: "tool", offline: "wifi-off", payment: "card" };
  function CodeGlyphs({ code }) {
    return h2("div", { className: "dia-code-big", "aria-hidden": true }, String(code).split("").map((c, i) => c === "0" ? h2("svg", { key: i, viewBox: "0 0 100 100", className: "dia-code-big__o" }, h2("circle", { cx: 50, cy: 50, r: 48, fill: "var(--ochre)" }), h2("circle", { cx: 50, cy: 50, r: 34, fill: "var(--terre)" }), h2("circle", { cx: 50, cy: 50, r: 20, fill: "var(--surface-100)" }), h2("circle", { cx: 50, cy: 50, r: 9, fill: "var(--brand)" })) : h2("span", { key: i }, c)));
  }
  function SystemPage({ kind = "notfound", code, title, text, detail, actions, inline }) {
    return h2(
      "main",
      { className: cx2("dia-syspage", inline && "dia-syspage--inline") },
      code ? h2(CodeGlyphs, { code }) : h2("div", { className: "dia-syspage__art" }, h2(Motif, null), h2("span", null, h2(Icon, { name: SCENE_ICON[kind] || "info", size: 40 }))),
      h2("h1", null, title),
      text && h2("p", { className: "dia-syspage__text" }, text),
      detail && h2("div", { className: "dia-syspage__detail" }, detail),
      actions && h2("div", { className: "dia-syspage__actions" }, actions)
    );
  }
  function PasswordField({ label = "Mot de passe", value: vp, defaultValue, onChange, showRules, hint, error, ...rest }) {
    const [v, setV] = useState2(vp || defaultValue || "");
    const [show, setShow] = useState2(false);
    const val = vp ?? v;
    const rules = [{ k: "Au moins 8 caract\xE8res", ok: val.length >= 8 }, { k: "Une majuscule", ok: /[A-Z]/.test(val) }, { k: "Un chiffre", ok: /\d/.test(val) }];
    const uid = "pw" + label.replace(/\W/g, "");
    return h2(
      "div",
      { className: "dia-field" },
      h2("label", { htmlFor: uid }, label),
      h2(
        "div",
        { className: cx2("dia-control", error && "dia-control--error") },
        h2("input", { id: uid, type: show ? "text" : "password", autoComplete: "current-password", value: val, onChange: (e) => {
          setV(e.target.value);
          onChange && onChange(e.target.value);
        }, ...rest }),
        h2("button", { type: "button", className: "dia-iconbtn", style: { width: 36, height: 36, margin: "0 -8px 0 0" }, "aria-label": show ? "Masquer le mot de passe" : "Afficher le mot de passe", "aria-pressed": show, onClick: () => setShow(!show) }, h2(Icon, { name: show ? "eye-off" : "eye", size: 20 }))
      ),
      error && h2("div", { className: "dia-err" }, h2(Icon, { name: "alert", size: 16 }), error),
      hint && !error && h2("div", { className: "dia-hint" }, hint),
      showRules && h2("ul", { className: "dia-rules", "aria-label": "R\xE8gles du mot de passe" }, rules.map((r) => h2("li", { key: r.k, className: r.ok ? "is-ok" : "" }, h2(Icon, { name: r.ok ? "check" : "dot", size: 16, strokeWidth: 2.25 }), r.k, h2("span", { style: { position: "absolute", left: -9999 } }, r.ok ? " : respect\xE9e" : " : non respect\xE9e"))))
    );
  }
  function AuthCard({ title, subtitle, children, footer, brand = "DIA", aside }) {
    return h2(
      "div",
      { className: "dia-auth" },
      h2("aside", { className: "dia-auth__aside", "aria-hidden": true }, h2(Motif, { palette: ["var(--brand)", "var(--terre)", "var(--ochre)", "var(--surface-100)"] }), h2("div", { className: "dia-auth__brand" }, brand), aside && h2("p", null, aside)),
      h2("section", { className: "dia-auth__main" }, h2("div", { className: "dia-auth__card" }, h2("div", { className: "dia-wordmark", style: { padding: 0 } }, brand, h2("i")), h2("h1", null, title), subtitle && h2("p", { className: "dia-auth__sub" }, subtitle), h2("div", { className: "dia-auth__body" }, children), footer && h2("div", { className: "dia-auth__foot" }, footer)))
    );
  }
  function LegalPage({ title, updated, sections = [] }) {
    return h2(
      "div",
      { className: "dia-legal" },
      h2("nav", { className: "dia-legal__toc", "aria-label": "Sommaire" }, h2("div", { className: "dia-group__t" }, "Sommaire"), sections.map((s) => h2("a", { key: s.id, href: "#" + s.id }, s.title))),
      h2("article", { className: "dia-prose" }, h2("h1", null, title), updated && h2("p", { className: "dia-prose__meta" }, "Mise \xE0 jour le " + updated), sections.map((s) => h2("section", { key: s.id, id: s.id }, h2("h2", null, s.title), [].concat(s.body).map((p, i) => h2("p", { key: i }, p)))))
    );
  }
  function ConsentBanner({ categories = [{ id: "n", label: "Cookies n\xE9cessaires", hint: "Connexion, s\xE9curit\xE9, r\xE9servation. Toujours actifs.", locked: true }, { id: "m", label: "Mesure d'audience", hint: "Nous aide \xE0 am\xE9liorer le site. Donn\xE9es anonymis\xE9es." }], expanded, onAccept, onRefuse, onSave }) {
    const [open, setOpen] = useState2(!!expanded);
    return h2(
      "div",
      { className: "dia-consent", role: "region", "aria-label": "Cookies" },
      h2("div", null, h2("h2", null, "Vos choix sur les cookies"), h2("p", null, "Nous utilisons des cookies n\xE9cessaires au fonctionnement du site. Les autres sont facultatifs et d\xE9sactiv\xE9s tant que vous ne les acceptez pas.")),
      open && h2("div", { className: "dia-consent__list" }, categories.map((c) => h2("div", { key: c.id, className: "dia-row" }, h2("div", null, h2("b", { style: { display: "block", font: "600 16px/22px var(--font-sans)" } }, c.label), h2("span", { className: "dia-hint" }, c.hint)), h2(Switch, { label: "", defaultChecked: c.locked, onChange: () => {
      } })))),
      h2("div", { className: "dia-consent__actions" }, h2(Button, { variant: "secondary", onClick: onRefuse }, "Tout refuser"), open ? h2(Button, { variant: "secondary", onClick: onSave }, "Enregistrer mes choix") : h2(Button, { variant: "ghost", onClick: () => setOpen(true) }, "Personnaliser"), h2(Button, { onClick: onAccept }, "Tout accepter"))
    );
  }
  function InstallPrompt({ platform: p0 = "iphone", onInstall }) {
    const [p, setP] = useState2(p0);
    const steps = p === "iphone" ? ["Ouvrez DIA dans Safari.", "Touchez le bouton Partager, en bas de l'\xE9cran.", "Choisissez \xAB Sur l'\xE9cran d'accueil \xBB, puis \xAB Ajouter \xBB."] : ["Ouvrez DIA dans Chrome.", "Touchez \xAB Installer l'application \xBB ci-dessous.", "Confirmez : DIA appara\xEEt sur votre \xE9cran d'accueil."];
    return h2(
      "div",
      { className: "dia-card dia-install" },
      h2("div", { className: "dia-install__top" }, h2("span", { className: "dia-visit__ic", style: { width: 48, height: 48 } }, h2(Icon, { name: "smartphone", size: 24 })), h2("div", null, h2("h2", null, "Installer DIA sur votre t\xE9l\xE9phone"), h2("p", null, "Acc\xE8s direct depuis l'\xE9cran d'accueil, et consultation des visites m\xEAme sans r\xE9seau."))),
      h2(SegmentedControl, { value: p, onChange: setP, items: [{ id: "iphone", label: "iPhone" }, { id: "android", label: "Android" }], label: "Type de t\xE9l\xE9phone" }),
      h2("ol", { className: "dia-install__steps" }, steps.map((s, i) => h2("li", { key: i }, h2("span", null, i + 1), s))),
      p === "android" && h2(Button, { full: true, icon: "download", onClick: onInstall }, "Installer l'application")
    );
  }
  function PageHeader({ title, description, breadcrumb = [], actions, tabs }) {
    return h2(
      "header",
      { className: "dia-pagehead" },
      breadcrumb.length > 0 && h2("nav", { "aria-label": "Fil d'Ariane", className: "dia-crumbs" }, breadcrumb.map((b, i) => h2(React2.Fragment, { key: b }, i > 0 && h2(Icon, { name: "chevron-right", size: 14 }), i === breadcrumb.length - 1 ? h2("span", { "aria-current": "page" }, b) : h2("a", { href: "#", onClick: (e) => e.preventDefault() }, b)))),
      h2("div", { className: "dia-pagehead__row" }, h2("div", { style: { minWidth: 0 } }, h2("h1", null, title), description && h2("p", null, description)), actions && h2("div", { className: "dia-pagehead__actions" }, actions)),
      tabs
    );
  }
  function StatCard({ label, value, hint, icon, tone = "neutral", onClick, loading }) {
    const El = onClick ? "button" : "div";
    return h2(
      El,
      { className: cx2("dia-stat", onClick && "dia-stat--link"), onClick, type: onClick ? "button" : void 0 },
      h2("div", { className: "dia-stat__top" }, h2("span", { className: "dia-stat__k" }, label), icon && h2("span", { className: cx2("dia-stat__ic", "dia-stat__ic--" + tone) }, h2(Icon, { name: icon, size: 18 }))),
      loading ? h2("div", { className: "dia-skel", style: { width: 72, height: 36 } }) : h2("div", { className: "dia-stat__v" }, value),
      hint && h2("div", { className: "dia-stat__h" }, hint),
      onClick && h2("span", { className: "dia-stat__go" }, h2(Icon, { name: "arrow-right", size: 18 }))
    );
  }
  function Tabs({ items = [], value, onChange, label = "Onglets" }) {
    const [v, setV] = useState2(items[0] && items[0].id);
    const cur = value ?? v;
    return h2("div", { className: "dia-tabs", role: "tablist", "aria-label": label }, items.map((t) => h2("button", { key: t.id, type: "button", role: "tab", "aria-selected": cur === t.id, className: "dia-tab", onClick: () => {
      setV(t.id);
      onChange && onChange(t.id);
    } }, t.label, t.count != null && h2("span", { className: "dia-tab__n" }, t.count))));
  }
  function SegmentedControl({ items = [], value, onChange, label }) {
    const [v, setV] = useState2(items[0] && items[0].id);
    const cur = value ?? v;
    return h2("div", { className: "dia-seg", role: "radiogroup", "aria-label": label }, items.map((t) => h2("button", { key: t.id, type: "button", role: "radio", "aria-checked": cur === t.id, className: "dia-seg__b", onClick: () => {
      setV(t.id);
      onChange && onChange(t.id);
    } }, t.icon && h2(Icon, { name: t.icon, size: 18 }), t.label)));
  }
  function SearchField({ placeholder = "Rechercher", value: vp, onChange, onSearch, label = "Rechercher" }) {
    const [v, setV] = useState2(vp || "");
    const val = vp ?? v;
    return h2("form", { className: "dia-control dia-searchfield", role: "search", onSubmit: (e) => {
      e.preventDefault();
      onSearch && onSearch(val);
    } }, h2(Icon, { name: "search", size: 20 }), h2("input", { type: "search", "aria-label": label, placeholder, value: val, onChange: (e) => {
      setV(e.target.value);
      onChange && onChange(e.target.value);
    } }), val && h2("button", { type: "button", className: "dia-iconbtn", style: { width: 32, height: 32 }, "aria-label": "Effacer", onClick: () => {
      setV("");
      onChange && onChange("");
    } }, h2(Icon, { name: "x", size: 16 })));
  }
  function Pagination({ page = 1, total = 0, pageSize = 20, onChange }) {
    const pages = Math.max(1, Math.ceil(total / pageSize));
    const list = [];
    for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - page) <= 1) list.push(i);
    else if (list[list.length - 1] !== "\u2026") list.push("\u2026");
    const from = total ? (page - 1) * pageSize + 1 : 0, to = Math.min(total, page * pageSize);
    return h2(
      "nav",
      { className: "dia-pager", "aria-label": "Pagination" },
      h2("span", { className: "dia-pager__info" }, from + "\u2013" + to + " sur " + total),
      h2("div", { className: "dia-pager__pages" }, h2(IconButton, { icon: "chevron-left", label: "Page pr\xE9c\xE9dente", disabled: page <= 1, onClick: () => onChange && onChange(page - 1) }), list.map((p, i) => p === "\u2026" ? h2("span", { key: "e" + i, className: "dia-pager__gap" }, "\u2026") : h2("button", { key: p, type: "button", className: "dia-pager__p", "aria-current": p === page ? "page" : void 0, onClick: () => onChange && onChange(p) }, p)), h2(IconButton, { icon: "chevron-right", label: "Page suivante", disabled: page >= pages, onClick: () => onChange && onChange(page + 1) }))
    );
  }
  function Menu({ label = "Actions", trigger, items = [], defaultOpen, align = "right" }) {
    const [open, setOpen] = useState2(!!defaultOpen);
    const ref = useRef2(null);
    useEffect2(() => {
      if (!open) return;
      const d = (e) => {
        if (ref.current && !ref.current.contains(e.target)) setOpen(false);
      };
      const k = (e) => e.key === "Escape" && setOpen(false);
      document.addEventListener("mousedown", d);
      document.addEventListener("keydown", k);
      return () => {
        document.removeEventListener("mousedown", d);
        document.removeEventListener("keydown", k);
      };
    }, [open]);
    return h2(
      "div",
      { className: "dia-menu", ref },
      trigger ? h2("span", { onClick: () => setOpen(!open) }, trigger) : h2(IconButton, { icon: "more", label, "aria-haspopup": "menu", "aria-expanded": open, onClick: () => setOpen(!open) }),
      open && h2("ul", { className: cx2("dia-menu__list", "dia-menu__list--" + align), role: "menu" }, items.map((it, i) => it.divider ? h2("li", { key: i, role: "separator", className: "dia-menu__sep" }) : h2("li", { key: it.label, role: "none" }, h2("button", { type: "button", role: "menuitem", className: cx2("dia-menu__item", it.danger && "is-danger"), onClick: () => {
        setOpen(false);
        it.onSelect && it.onSelect();
      } }, it.icon && h2(Icon, { name: it.icon, size: 18 }), it.label))))
    );
  }
  var AV = [["var(--brand-tint)", "var(--brand)"], ["var(--attention-tint)", "var(--attention)"], ["var(--positive-tint)", "var(--positive)"], ["var(--negative-tint)", "var(--negative)"]];
  function Avatar({ name = "", src, size = 40, status }) {
    const ini = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
    const k = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AV.length;
    return h2("span", { className: "dia-avatar", style: { width: size, height: size, fontSize: size * 0.38, background: AV[k][0], color: AV[k][1] }, role: "img", "aria-label": name }, src ? h2("img", { src, alt: "" }) : ini, status && h2("i", { className: "dia-avatar__dot dia-avatar__dot--" + status }));
  }
  function Banner({ tone = "info", title, children, action, onClose }) {
    const ic = { info: "info", attention: "alert", negative: "alert", positive: "check" }[tone];
    return h2("div", { className: cx2("dia-banner", "dia-banner--" + tone), role: tone === "negative" ? "alert" : "status" }, h2(Icon, { name: ic, size: 22 }), h2("div", { className: "dia-banner__t" }, title && h2("b", null, title), children && h2("span", null, children)), action, onClose && h2(IconButton, { icon: "x", label: "Fermer", onClick: onClose }));
  }
  function Timeline({ items = [] }) {
    return h2("ol", { className: "dia-timeline" }, items.map((it, i) => h2("li", { key: i }, h2("span", { className: cx2("dia-timeline__dot", "dia-timeline__dot--" + (it.tone || "neutral")) }, h2(Icon, { name: it.icon || "dot", size: 16, strokeWidth: 2.25 })), h2("div", null, h2("div", { className: "dia-timeline__h" }, h2("b", null, it.title), h2("time", null, it.time)), it.text && h2("p", null, it.text), it.by && h2("span", { className: "dia-hint" }, it.by)))));
  }
  function DescriptionList({ items = [], columns = 2 }) {
    return h2("dl", { className: "dia-dl", style: { "--cols": columns } }, items.map((it) => h2("div", { key: it.k }, h2("dt", null, it.k), h2("dd", null, it.v))));
  }
  function DeadlineTag({ days }) {
    const late = days < 0, tone = late ? "negative" : days === 0 ? "negative" : days <= 3 ? "attention" : "neutral";
    const txt = late ? "En retard de " + -days + (days === -1 ? " jour" : " jours") : days === 0 ? "Aujourd'hui" : days === 1 ? "Demain" : days + " jours restants";
    return h2(StatusPill, { tone: tone === "neutral" ? "neutral" : tone }, h2("span", null, txt));
  }
  function NotificationItem({ icon = "bell", title, text, time, unread, action, onClick }) {
    return h2("div", { className: cx2("dia-notif", unread && "is-unread"), onClick }, h2("span", { className: "dia-notif__ic" }, h2(Icon, { name: icon, size: 20 })), h2("div", { className: "dia-notif__b" }, h2("div", { className: "dia-notif__h" }, h2("b", null, title), unread && h2("span", { className: "dia-notif__new" }, "Non lue")), text && h2("p", null, text), h2("time", null, time)), action);
  }
  function PermissionMatrix({ roles = [], groups = [], value = {}, base, editable }) {
    return h2("div", { className: "dia-table-wrap dia-matrix" }, h2(
      "table",
      { className: "dia-table" },
      h2("thead", null, h2("tr", null, h2("th", { scope: "col" }, "Droit"), roles.map((r) => h2("th", { key: r.id, scope: "col", className: "is-right" }, r.label)))),
      h2("tbody", null, groups.map((g) => [h2("tr", { key: g.title }, h2("td", { colSpan: roles.length + 1, className: "dia-matrix__g" }, g.title)), ...g.items.map((p) => h2("tr", { key: p.id }, h2("td", null, p.label), roles.map((r) => {
        const on = (value[r.id] || []).includes(p.id);
        const diff = base && (base[r.id] || []).includes(p.id) !== on;
        return h2("td", { key: r.id, className: "is-right" }, editable ? h2(Checkbox, { label: "", defaultChecked: on, "aria-label": p.label + ", " + r.label }) : h2("span", { className: cx2("dia-matrix__c", on && "is-on", diff && "is-diff"), role: "img", "aria-label": (on ? "Autoris\xE9" : "Non autoris\xE9") + (diff ? ", modifi\xE9" : "") }, h2(Icon, { name: on ? "check" : "minus", size: 16, strokeWidth: 2.25 })));
      })))]))
    ));
  }
  function CopyField({ label, value }) {
    const [ok, setOk] = useState2(false);
    return h2("div", { className: "dia-field" }, label && h2("label", null, label), h2("div", { className: "dia-control dia-copy" }, h2("input", { readOnly: true, value, "aria-label": label, onFocus: (e) => e.target.select() }), h2(Button, { size: "sm", variant: ok ? "ghost" : "secondary", icon: ok ? "check" : "copy", onClick: () => {
      navigator.clipboard && navigator.clipboard.writeText(value);
      setOk(true);
      setTimeout(() => setOk(false), 2e3);
    } }, ok ? "Copi\xE9" : "Copier")));
  }
  function MessagePreview({ kind = "sms", from = "DIA", subject, body = "", limit }) {
    const parts = body.split(/(\{\{[^}]+\}\})/g).map((p, i) => /^\{\{/.test(p) ? h2("mark", { key: i, className: "dia-var" }, p.slice(2, -2).trim()) : p);
    return h2("div", { className: cx2("dia-msg", "dia-msg--" + kind) }, kind === "email" ? [h2("div", { key: "h", className: "dia-msg__head" }, h2("span", null, "De : " + from), h2("b", null, subject)), h2("div", { key: "b", className: "dia-msg__body" }, parts)] : [h2("div", { key: "f", className: "dia-msg__from" }, from), h2("div", { key: "b", className: "dia-msg__bubble" }, parts), limit && h2("div", { key: "c", className: cx2("dia-hint", body.length > limit && "dia-err") }, body.length + " / " + limit + " caract\xE8res")]);
  }
  var MONTHS = ["janvier", "f\xE9vrier", "mars", "avril", "mai", "juin", "juillet", "ao\xFBt", "septembre", "octobre", "novembre", "d\xE9cembre"];
  var key = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  function Calendar({ month: m0, value, onChange, isDisabled, marked = {}, today = /* @__PURE__ */ new Date() }) {
    const base = m0 || value || today;
    const [cur, setCur] = useState2(new Date(base.getFullYear(), base.getMonth(), 1));
    const [sel, setSel] = useState2(value || null);
    const s = value || sel;
    const first = (cur.getDay() + 6) % 7, days = new Date(cur.getFullYear(), cur.getMonth() + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < first; i++) cells.push(null);
    for (let d = 1; d <= days; d++) cells.push(new Date(cur.getFullYear(), cur.getMonth(), d));
    return h2(
      "div",
      { className: "dia-cal" },
      h2("div", { className: "dia-cal__head" }, h2("h3", null, MONTHS[cur.getMonth()] + " " + cur.getFullYear()), h2("div", null, h2(IconButton, { icon: "chevron-left", label: "Mois pr\xE9c\xE9dent", onClick: () => setCur(new Date(cur.getFullYear(), cur.getMonth() - 1, 1)) }), h2(IconButton, { icon: "chevron-right", label: "Mois suivant", onClick: () => setCur(new Date(cur.getFullYear(), cur.getMonth() + 1, 1)) }))),
      h2(
        "div",
        { className: "dia-cal__grid", role: "grid" },
        ["L", "M", "M", "J", "V", "S", "D"].map((d, i) => h2("span", { key: i, className: "dia-cal__dow", "aria-hidden": true }, d)),
        cells.map((d, i) => d ? h2("button", { key: i, type: "button", className: cx2("dia-cal__d", key(d) === key(today) && "is-today", s && key(s) === key(d) && "is-sel"), disabled: isDisabled && isDisabled(d), "aria-pressed": !!(s && key(s) === key(d)), "aria-label": d.getDate() + " " + MONTHS[d.getMonth()] + (marked[key(d)] ? ", " + marked[key(d)] + (marked[key(d)] > 1 ? " visites" : " visite") : ""), onClick: () => {
          setSel(d);
          onChange && onChange(d);
        } }, d.getDate(), marked[key(d)] ? h2("i", null) : null) : h2("span", { key: i }))
      )
    );
  }
  var toMin = (t) => {
    const [a, b] = t.split(":").map(Number);
    return a * 60 + (b || 0);
  };
  function WeekCalendar({ days = [], events = [], from = 8, to = 18, onEventClick, columns }) {
    const hrs = [];
    for (let i = from; i < to; i++) hrs.push(i);
    const H = 56;
    const show = columns ? days.slice(0, columns) : days;
    return h2(
      "div",
      { className: "dia-week", style: { "--n": show.length } },
      h2("div", { className: "dia-week__head" }, h2("span"), show.map((d) => h2("div", { key: d.id, className: cx2("dia-week__day", d.today && "is-today") }, h2("span", null, d.dow), h2("b", null, d.date)))),
      h2("div", { className: "dia-week__body", style: { height: hrs.length * H } }, h2("div", { className: "dia-week__hours" }, hrs.map((x) => h2("span", { key: x, style: { height: H } }, x + " h"))), show.map((d, ci) => h2("div", { key: d.id, className: "dia-week__col" }, hrs.map((x) => h2("i", { key: x, style: { height: H } })), events.filter((e) => e.day === d.id).map((e, i) => h2("button", { key: i, type: "button", className: cx2("dia-ev", "dia-ev--" + (e.tone || "info")), style: { top: (toMin(e.from) - from * 60) / 60 * H + 2, height: Math.max(28, (toMin(e.to) - toMin(e.from)) / 60 * H - 4) }, onClick: () => onEventClick && onEventClick(e) }, h2("b", null, e.title), e.sub && h2("span", null, e.sub))))))
    );
  }
  function SiteHeader({ brand = "DIA", items = [], active, action, onSelect }) {
    return h2("header", { className: "dia-site" }, h2("a", { href: "#", className: "dia-site__brand", onClick: (e) => e.preventDefault() }, brand), h2("nav", { className: "dia-site__nav", "aria-label": "Navigation" }, items.map((it) => h2("a", { key: it.id, href: "#", "aria-current": it.id === active ? "page" : void 0, onClick: (e) => {
      e.preventDefault();
      onSelect && onSelect(it.id);
    } }, it.label))), h2("div", { className: "dia-site__act" }, action, h2("button", { type: "button", className: "dia-btn dia-btn--ghost dia-site__burger", "aria-label": "Ouvrir le menu" }, h2(Icon, { name: "menu", size: 20 }), "Menu")));
  }
  function SiteFooter({ brand = "Agence", about, links = [], contact }) {
    return h2("footer", { className: "dia-foot" }, h2("div", { className: "dia-foot__grid" }, h2("div", null, h2("div", { className: "dia-foot__b" }, brand), about && h2("p", null, about), contact), h2("nav", { "aria-label": "Informations l\xE9gales" }, h2("div", { className: "dia-group__t" }, "Informations"), links.map((l) => { const o = typeof l === "string" ? { label: l } : l; return h2("a", { key: o.label, href: o.href || "#", onClick: o.href ? void 0 : (e) => e.preventDefault() }, o.label); }))), h2("div", { className: "dia-foot__legal" }, "Plateforme de visites propuls\xE9e par DIA"));
  }
  function Hero({ eyebrow, title, text, children }) {
    return h2("section", { className: "dia-hero" }, h2("div", { className: "dia-hero__t" }, eyebrow && h2("div", { className: "dia-group__t" }, eyebrow), h2("h1", null, title), text && h2("p", null, text), children), h2("div", { className: "dia-hero__art", "aria-hidden": true }, h2(Motif, { palette: ["var(--brand)", "var(--terre)", "var(--ochre)", "var(--surface-100)"] })));
  }
  function BookingCard({ price, per, fee, unavailable, onBook, onAsk, sticky }) {
    return h2(
      "aside",
      { className: cx2("dia-card dia-book", sticky && "dia-book--sticky") },
      h2("div", null, h2("div", { className: "dia-price" }, fcfa(price), per && h2("small", null, per)), fee != null && h2("div", { className: "dia-hint", style: { marginTop: 4 } }, fee === 0 ? "Visite gratuite" : "Frais de visite : " + fcfa(fee))),
      unavailable ? h2(Banner, { tone: "attention", title: "Bien indisponible" }, "La r\xE9servation est ferm\xE9e pour le moment.") : h2(Button, { size: "lg", full: true, icon: "calendar", onClick: onBook }, "R\xE9server une visite"),
      h2(Button, { variant: "secondary", full: true, icon: "message", onClick: onAsk }, "Poser une question")
    );
  }
  function PriceBreakdown({ lines = [], total, note, policy }) {
    return h2("div", { className: "dia-card dia-pb" }, h2("h3", null, "D\xE9tail \xE0 payer"), h2("dl", null, lines.map((l) => h2("div", { key: l.label }, h2("dt", null, l.label, l.hint && h2("span", { className: "dia-hint" }, l.hint)), h2("dd", null, fcfa(l.amount))))), h2("div", { className: "dia-pb__total" }, h2("span", null, "Total"), h2("b", null, fcfa(total))), note && h2(Banner, { tone: "info" }, note), policy && h2("p", { className: "dia-hint", style: { margin: 0 } }, policy));
  }
  function FeatureList({ items = [], columns = 2 }) {
    return h2("ul", { className: "dia-features", style: { "--cols": columns } }, items.map((it) => h2("li", { key: it.label, className: it.off ? "is-off" : "" }, h2(Icon, { name: it.icon || (it.off ? "x" : "check"), size: 20 }), it.label, it.off && h2("span", { style: { position: "absolute", left: -9999 } }, " (non disponible)"))));
  }
  function PhotoUploader({ items = [], max = 12, onAdd, onRemove }) {
    return h2(
      "div",
      { className: "dia-up" },
      h2(
        "div",
        { className: "dia-up__grid" },
        items.map((it, i) => h2(
          "div",
          { key: it.id, className: cx2("dia-up__t", it.state === "error" && "is-error") },
          it.src ? h2("img", { src: it.src, alt: "" }) : h2("svg", { viewBox: "0 0 400 300", preserveAspectRatio: "xMidYMid slice", className: "dia-motif" }, h2("rect", { width: 400, height: 300, fill: "var(--surface-200)" }), h2("circle", { cx: 200, cy: 150, r: 60, fill: "var(--line)" })),
          i === 0 && it.state !== "error" && h2("span", { className: "dia-prop__tag", style: { top: 8, left: 8, height: 24, font: "700 11px/24px var(--font-sans)" } }, "Principale"),
          it.state === "uploading" && h2("div", { className: "dia-up__prog", role: "progressbar", "aria-valuenow": it.progress, "aria-valuemin": 0, "aria-valuemax": 100 }, h2("i", { style: { width: it.progress + "%" } })),
          it.state === "error" && h2("div", { className: "dia-up__err" }, h2(Icon, { name: "alert", size: 18 }), "\xC9chec de l'envoi"),
          h2("button", { type: "button", className: "dia-up__x", "aria-label": "Retirer la photo " + (i + 1), onClick: () => onRemove && onRemove(it) }, h2(Icon, { name: "x", size: 16 }))
        )),
        items.length < max && h2("button", { type: "button", className: "dia-up__add", onClick: onAdd }, h2(Icon, { name: "plus", size: 24 }), "Ajouter des photos")
      ),
      h2("p", { className: "dia-hint", style: { margin: "12px 0 0" } }, items.length + " sur " + max + " photos. La premi\xE8re est la photo principale. Format JPEG ou PNG, 5 Mo au plus.")
    );
  }
  function ReorderList({ items = [], onChange }) {
    const [l, setL] = useState2(items);
    const move = (i, d) => {
      const n = l.slice();
      const j = i + d;
      if (j < 0 || j >= n.length) return;
      [n[i], n[j]] = [n[j], n[i]];
      setL(n);
      onChange && onChange(n);
    };
    return h2("ol", { className: "dia-reorder" }, l.map((it, i) => h2("li", { key: it.id }, h2("span", { className: "dia-reorder__n" }, i + 1), h2("span", { className: "dia-reorder__l" }, it.label, it.hint && h2("small", null, it.hint)), h2(IconButton, { icon: "arrow-up", label: "Monter " + it.label, disabled: i === 0, onClick: () => move(i, -1) }), h2(IconButton, { icon: "arrow-down", label: "Descendre " + it.label, disabled: i === l.length - 1, onClick: () => move(i, 1) }))));
  }

  function FormSection({ title, description, columns = 2, children }) {
    return h("section", { className: "dia-fsec" }, h("header", { className: "dia-fsec__h" }, h("h3", null, title), description && h("p", null, description)), h("div", { className: "dia-fsec__b", style: { "--cols": columns } }, children));
  }
  function FormActions({ primaryLabel = "Enregistrer", secondaryLabel = "Annuler", destructiveLabel, note, dirty, loading, sticky = true, onPrimary, onSecondary, onDestructive }) {
    return h(
      "div",
      { className: cx("dia-factions", sticky && "dia-factions--sticky") },
      h("div", { className: "dia-factions__n" }, dirty ? h(StatusPill, { tone: "attention" }, "Modifications non enregistr\xE9es") : note && h("span", { className: "dia-hint" }, note)),
      h(
        "div",
        { className: "dia-factions__b" },
        destructiveLabel && h(Button, { variant: "ghost", className: "dia-factions__d", onClick: onDestructive }, destructiveLabel),
        secondaryLabel && h(Button, { variant: "secondary", onClick: onSecondary }, secondaryLabel),
        h(Button, { loading, onClick: onPrimary }, primaryLabel)
      )
    );
  }
  function ChecklistCard({ title = "Pour d\xE9marrer", items = [], onSelect }) {
    const done = items.filter((i) => i.done).length;
    return h(
      "div",
      { className: "dia-card dia-cl" },
      h("div", { className: "dia-cl__h" }, h("h3", null, title), h("span", { className: "dia-hint" }, done + " sur " + items.length)),
      h("div", { className: "dia-cl__bar", role: "progressbar", "aria-valuenow": done, "aria-valuemin": 0, "aria-valuemax": items.length }, h("span", { style: { width: items.length ? 100 * done / items.length + "%" : "0%" } })),
      h("ul", null, items.map((it) => h("li", { key: it.id }, h(
        "button",
        { type: "button", className: cx("dia-cl__i", it.done && "is-done"), onClick: () => onSelect && onSelect(it) },
        h("span", { className: "dia-cl__dot", "aria-hidden": true }, it.done && h(Icon, { name: "check", size: 14, strokeWidth: 2.5 })),
        h("span", { className: "dia-cl__t" }, it.label, it.hint && h("small", null, it.hint)),
        it.done ? h("span", { className: "dia-cl__ok" }, "Fait") : h(Icon, { name: "chevron-right", size: 18 })
      ))))
    );
  }
  var VISIT_MODES = [
    { id: "contact", title: "Contact seulement", text: "Le visiteur vous appelle ou vous \xE9crit. Pas de demande de visite sur le site.", icon: "phone" },
    { id: "free", title: "Visite gratuite sur demande", text: "Le visiteur laisse son nom et son num\xE9ro ; vous confirmez le jour et l’heure. Aucun paiement.", icon: "calendar" },
    { id: "paid", title: "Visite payante en ligne", text: "Le visiteur choisit un cr\xE9neau et paie des frais de visite. Les remboursements suivent votre r\xE8gle d’annulation.", icon: "card" }
  ];
  function VisitModeChooser({ value, onChange, disabled = [], modes = VISIT_MODES }) {
    return h("div", { className: "dia-vm", role: "radiogroup", "aria-label": "Mode de visite" }, modes.map((m) => {
      const off = disabled.includes(m.id);
      const sel = value === m.id;
      return h(
        "button",
        { key: m.id, type: "button", role: "radio", "aria-checked": sel, disabled: off, className: cx("dia-vm__o", sel && "is-sel"), onClick: () => !off && onChange && onChange(m.id) },
        h("span", { className: "dia-vm__i" }, h(Icon, { name: m.icon, size: 22 })),
        h("span", { className: "dia-vm__t" }, m.title, off && h(StatusPill, { tone: "neutral" }, "Bient\xF4t")),
        h("span", { className: "dia-vm__d" }, m.text),
        h("span", { className: "dia-vm__r", "aria-hidden": true }, sel && h(Icon, { name: "check", size: 16, strokeWidth: 2.5 }))
      );
    }));
  }
  function DetailHeader({ title, subtitle, status, meta = [], backLabel, onBack, actions }) {
    return h(
      "header",
      { className: "dia-dh" },
      backLabel && h("button", { type: "button", className: "dia-dh__back", onClick: onBack }, h(Icon, { name: "arrow-left", size: 18 }), backLabel),
      h("div", { className: "dia-dh__row" }, h("div", { className: "dia-dh__t" }, h("h1", null, title), status && h(StatusPill, { tone: status.tone }, status.label)), actions && h("div", { className: "dia-dh__a" }, actions)),
      subtitle && h("p", { className: "dia-dh__s" }, subtitle),
      meta.length > 0 && h("dl", { className: "dia-dh__m" }, meta.map((m) => h("div", { key: m.label }, h("dt", null, m.label), h("dd", null, m.value))))
    );
  }
  return __toCommonJS(main_exports);
})();
