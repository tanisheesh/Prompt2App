# Accessibility Statement — Prompt2App

**Prompt2App** is committed to providing an accessible experience for all users, including people navigating with keyboards, screen readers, zoom, or reduced-motion preferences.

---

## Conformance Target

We aim to conform to **WCAG 2.1 Level AA** across all core user workflows on [https://prompt2app.tanisheesh.in](https://prompt2app.tanisheesh.in).

---

## Supported Environments

| Category | Supported Targets |
|---|---|
| **Desktop Browsers** | Latest Chromium (Chrome / Edge), Firefox, and Safari (`1280px+`) |
| **Mobile Viewports** | Modern iOS Safari and Android Chrome (`375px+`, zero horizontal scroll) |
| **Input & Navigation** | Full keyboard navigation (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`) with visible `focus-visible` indicators |
| **Assistive Technology** | Semantic HTML landmarks (`<main>`, `<nav>`, `<footer>`), labeled form controls, and ARIA live regions (`aria-live="polite"`) for dynamic status |

---

## Built-In Practices & Testing

- **Semantic structure & contrast:** Text and interactive controls target WCAG AA contrast ratios (≥ 4.5:1 normal text, ≥ 3:1 large text and UI components).
- **Predictable async states:** Build progress, empty states, and error banners announce status cleanly without trapping keyboard focus or breaking layout stability.
- **Automated verification:** Playwright and `@axe-core/playwright` check the public pages at `375px`, `390px`, `768px` and `1280px`, and the Studio with a generated app at `390px`, `768px` and `1280px`. Critical and serious WCAG violations fail CI. Tests run in Chromium only.

---

## Known Limitations

| Area | Limitation | Planned Mitigation / Workaround |
|---|---|---|
| Generated apps | The HTML inside the preview is written by an AI model, so its accessibility is not guaranteed | Ask for fixes in a follow-up prompt, for example "label all form fields" |
| API Docs page | The viewer on `/api-docs` is a third-party component (Scalar) that our tests do not cover | The same content is available as plain JSON at `/api/openapi.json` |

---

## Reporting Accessibility Barriers

If you encounter an accessibility barrier on **Prompt2App**, please let us know so we can fix it:

1. **GitHub Issue:** [Open a bug report](../../issues/new?template=bug_report.yml) mentioning the page URL, browser/assistive tech used, and barrier encountered.
2. **Email:** [hi@tanisheesh.in](mailto:hi@tanisheesh.in) with the subject `Accessibility: Prompt2App`.

We aim to acknowledge accessibility reports within **5 business days** and prioritize fixes that block core navigation or content access.

---

<div align="center">

<h3>Tanish Poddar</h3>

<a href="https://tanisheesh.in"><img src="https://img.shields.io/badge/Website-tanisheesh.in-111111?style=flat-square&logo=googlechrome&logoColor=white" alt="Website"></a>
<a href="https://linkedin.com/in/tanisheesh"><img src="https://img.shields.io/badge/LinkedIn-tanisheesh-0A66C2?style=flat-square" alt="LinkedIn"></a>
<a href="https://github.com/tanisheesh"><img src="https://img.shields.io/badge/GitHub-tanisheesh-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub"></a>
<a href="mailto:hi@tanisheesh.in"><img src="https://img.shields.io/badge/Email-hi%40tanisheesh.in-EA4335?style=flat-square&logo=gmail&logoColor=white" alt="Email"></a>

</div>
