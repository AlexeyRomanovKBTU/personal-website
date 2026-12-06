# T6. Testing, traceability and security review

## Traceability

| Requirement | User story / AC | Test(s) | Result |
|---|---|---|---|
| FR-01 Home content | US-03 | TC-02, TC-07, manual M-01 | Pass |
| FR-02 Language selector on every page | US-01 / AC-01 | TC-04, TC-07, live L-02 | Pass |
| FR-03 Remember language, `?lang=` | US-01 / AC-02, US-02 / AC-03 | TC-06, live L-02 | Pass |
| FR-04 `<html lang>`, title, meta | US-01 / AC-01 | TC-04, TC-05, live L-02 | Pass |
| FR-05 Education | US-03 / AC-04 | TC-02, manual M-01 | Pass |
| FR-06 Subjects + descriptions, no grades | US-03 / AC-04 | TC-07, TC-14 | Pass |
| FR-07 Games, links, credits | US-04 / AC-05, AC-06 | TC-10, manual M-03 | Pass |
| FR-08 Achievement + hobbies | US-04 / AC-06 | TC-10 (evidence image 200), M-03 | Pass |
| FR-09 Contact + privacy | US-05 / AC-07, AC-08 | TC-10, TC-14, M-04 | Pass |
| FR-10 Navigation, current page, mobile menu | US-06 / AC-09 | TC-03, TC-09 | Pass |
| FR-11 404 page | — | TC-13, live L-01 | Pass |
| NFR-01 Responsive 320–1920 px | US-06 / AC-09 | TC-08, live L-02 (360 px), M-02 | Pass |
| NFR-02 WCAG 2.1 AA | US-07 / AC-10 | TC-11, TC-12, M-05 | Pass |
| NFR-03 Performance / weight | — | Page weight 0.6 MB total incl. images | Pass |
| NFR-04 Privacy | US-05 | TC-14, security review | Pass |
| NFR-05 Security / HTTPS | — | live L-01, L-03, security review | Pass |
| NFR-06 Static, relative paths | — | TC-10, live L-01 | Pass |
| NFR-07 i18n complete, UTF-8, reviewed | US-01 | TC-01, TC-07, owner review | Pass |
| NFR-08 Browsers | — | Chromium (automated), Chrome desktop (live), manual M-06 | Pass |

## Automated tests (`tests/site.test.mjs`, Playwright + axe-core, Chromium)

| ID | Area | Check | v1 (Bolt output) | Final |
|---|---|---|---|---|
| TC-01 | i18n | EN/RU/KK dictionaries have identical, non-empty keys | Pass (115 keys) | Pass (139) |
| TC-02 | Navigation | All four pages return 200 and have a title | Pass | Pass |
| TC-03 | Navigation | Nav links work from every page; `aria-current` set | Pass | Pass |
| TC-04 | Language | Switch on every page updates text, `<html lang>`, `aria-pressed` | Pass | Pass |
| TC-05 | Language | Title and meta description translated | Pass | Pass |
| TC-06 | Language | Persists across pages; `?lang=ru` works; invalid `?lang` ignored | Pass | Pass |
| TC-07 | Language | No empty translated element in RU/KK | Pass | Pass |
| TC-08 | Responsive | No horizontal scroll at 320/360/768/1280 px (EN, KK) | Pass | Pass |
| TC-09 | Responsive | Mobile menu opens (aria-expanded) and closes with Escape | **Fail** | Pass |
| TC-10 | Links | Internal links/assets 200; external links `_blank` + `noopener noreferrer` | Pass | Pass |
| TC-11 | Accessibility | axe-core: 0 WCAG 2.1 A/AA violations (EN, KK) | **Fail** (contrast ×28, label mismatch ×8) | Pass |
| TC-12 | Accessibility | First Tab is the skip link; every image has alt | Pass | Pass |
| TC-13 | Errors | Unknown URL → 404 status + custom page with link home | **Fail** (no 404 page) | Pass |
| TC-14 | Privacy | No site cookies, no third-party requests, no ID/GPA/email/phone | Pass | Pass |
| TC-15 | Errors | No console errors on any page | **Fail** (missing favicon) | Pass |

Plus **html-validate** on all pages: v1 had 4 errors (lower-case doctype); the final version has 0.

## Deployed-site tests (https://alexey-romanov.free.nf, in Chrome)

| ID | Check | Result |
|---|---|---|
| L-01 | HTTP → HTTPS 301; all 11 resources 200; `/no-such-page.html` → 404 custom page; `/tests/` blocked (404) | Pass |
| L-02 | 5 pages × 3 languages: `lang`, `aria-pressed`, translated `<title>`, no overflow at 360 px | 15/15 Pass |
| L-03 | Security headers present: CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy | Pass |
| L-04 | Visual check: "More about me" arrow spacing | **Fail**, then fixed (commit 66830ac) and re-checked: Pass |

## Manual tests

| ID | Area | Steps | Tester | Result |
|---|---|---|---|---|
| M-01 | Content | Compare every fact with the content inventory (C-01…C-12) | Alexey | Pass after removing 3 invented headings |
| M-02 | Mobile | Open the live site on a phone, use the menu, switch to KZ | Yerektus | see checklist |
| M-03 | Links | Open the 3 game links, the evidence image and LinkedIn | Yerektus | see checklist |
| M-04 | Privacy | Read the privacy statement; check that no email or phone is shown | Yerektus | see checklist |
| M-05 | Keyboard | Use only Tab/Enter/Escape on Home and Contact | Alexey | Pass |
| M-06 | Browser | Open in a second browser (Firefox/Edge/Safari) | Yerektus | see checklist |

## Security review

| Area | Finding | Action |
|---|---|---|
| Attack surface | Static files only: no server code, database, forms or login | none needed |
| XSS | Translations are written with `textContent`, never `innerHTML`; `?lang` is checked against a whitelist | ok |
| Transport | HTTPS works; `.htaccess` forces HTTPS (proxy-aware rule, no loop) | added |
| Headers | CSP `default-src 'self'` (no inline script/style), nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy | added in `.htaccess` |
| Reverse tabnabbing | All external links use `rel="noopener noreferrer"` | ok |
| Information leakage | `Options -Indexes`; `tests/`, `docs/`, README/AGENTS blocked if uploaded; they are not uploaded anyway | added |
| Secrets | No keys or credentials in the repo; FTP password never stored | ok |
| Personal data | No grades, ID, phone, email or address; photo is my own choice | ok |
| Third parties | No CDNs, fonts or analytics. The host adds a `__test` anti-bot cookie, disclosed in the privacy statement | statement corrected |
| Supply chain | No runtime dependencies; Playwright/axe are dev-only and not deployed | ok |
