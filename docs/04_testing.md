# T6. Testing

## Traceability (every acceptance criterion → test → result)

| AC | Requirement(s) | Test(s) | Result |
|---|---|---|---|
| AC-01 KZ on any page translates all text, `lang="kk"` | FR-02, FR-04 | TC-04, TC-05, TC-07, L-02 | Pass |
| AC-02 Choice persists across pages and reloads | FR-03 | TC-06, L-02, M-02 | Pass |
| AC-03 `?lang=ru` opens in Russian | FR-03 | TC-06, L-02 | Pass |
| AC-04 Education: KBTU, previous schools, subjects with descriptions, no grades | FR-05, FR-06 | TC-02, TC-07, TC-14, M-01 | Pass |
| AC-05 Game links open itch.io in a new tab | FR-07 | TC-10, M-03 | Pass |
| AC-06 Jam result and art credits visible | FR-07, FR-08 | TC-10 (evidence image 200), M-03 | Pass |
| AC-07 LinkedIn and itch.io; no email, phone or address | FR-09, NFR-04 | TC-14, TC-16, M-04 | Pass |
| AC-08 Privacy statement present | FR-09 | TC-14, M-04 | Pass |
| AC-09 No horizontal scroll at 360 px; menu button works | FR-10, NFR-01 | TC-08, TC-09, L-02, M-02 | Pass |
| AC-10 First Tab = skip link; focus visible; all controls reachable | NFR-02 | TC-11, TC-12, M-05 | Pass |

| Other requirement | Test(s) | Result |
|---|---|---|
| FR-01 Home content | TC-02, M-01 | Pass |
| FR-11 404 page | TC-13, L-01 | Pass |
| NFR-03 Weight | 0.6 MB total including images | Pass |
| NFR-05 Security / HTTPS | L-01, L-03, security review | Pass |
| NFR-06 Static, relative paths | TC-10, L-01 | Pass |
| NFR-07 i18n complete and reviewed | TC-01, TC-07, owner review | Pass |
| NFR-08 Browsers | Chromium (auto), Chrome desktop (live), Chrome on Android (M-02, M-06) | Pass |
| NFR-09 Usability | TC-03, TC-04 (same page after switch), M-02 | Pass |
| NFR-10 Maintainability | TC-01 key parity, `npm test`, README/AGENTS, refactor `fdfae5d` with 16/16 | Pass |

## Automated tests (`tests/site.test.mjs`, Playwright + axe-core)

| ID | Area | Check | v1 (Bolt) | v1.0.0 |
|---|---|---|---|---|
| TC-01 | i18n | EN/RU/KK have identical, non-empty keys | Pass | Pass |
| TC-02 | Navigation | Four pages return 200 and have a title | Pass | Pass |
| TC-03 | Navigation | Nav links from every page; `aria-current` | Pass | Pass |
| TC-04 | Language | Switch on every page: text, `lang`, `aria-pressed` | Pass | Pass |
| TC-05 | Language | Title and meta description translated | Pass | Pass |
| TC-06 | Language | Persists across pages; `?lang=ru`; invalid `?lang` ignored | Pass | Pass |
| TC-07 | Language | No empty translated element in RU/KK | Pass | Pass |
| TC-08 | Responsive | No horizontal scroll at 320/360/768/1280 px (EN, KK) | Pass | Pass |
| TC-09 | Responsive | Mobile menu opens (aria-expanded) and closes with Escape | **Fail** | Pass |
| TC-10 | Links | Internal resources 200; external links `_blank` + `noopener noreferrer` | Pass | Pass |
| TC-11 | Accessibility | axe-core: 0 WCAG 2.1 A/AA violations | **Fail** (contrast, label mismatch) | Pass |
| TC-12 | Accessibility | First Tab = skip link; every image has alt | Pass | Pass |
| TC-13 | Errors | Unknown URL → 404 + custom page with a link home | **Fail** | Pass |
| TC-14 | Privacy | No site cookies or third-party requests; no ID/GPA/email/phone | Pass | Pass |
| TC-15 | Errors | No console errors | **Fail** (favicon 404) | Pass |
| TC-16 | Forms | No form/input elements on any page; contact via links | (added later; passes on v1 too) | Pass |

**Result:** 11/15 on Bolt's version → **16/16** on v1.0.0. html-validate: 4 errors → 0. Browser compatibility: Chromium (automated), Chrome desktop (live) and Chrome on an Android phone (POCO F9 Ultra, M-02/M-06).

## Deployed-site tests (https://alexey-romanov.free.nf)

| ID | Check | Result |
|---|---|---|
| L-01 | HTTP → HTTPS 301; all 11 resources 200; `/no-such-page.html` → 404 custom page; `/tests/` blocked | Pass |
| L-02 | 5 pages × 3 languages: `lang`, `aria-pressed`, translated title, no overflow at 360 px | 15/15 Pass |
| L-03 | CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy present | Pass |
| L-04 | "More about me ↓" spacing | Fail → fixed (`66830ac`) → Pass |

## Manual tests

| ID | Steps | Tester | Result |
|---|---|---|---|
| M-01 | Compare every fact on the site with the content inventory | Alexey | Pass, after removing 3 invented headings |
| M-02 | Phone: open the menu, visit every page, switch KZ → RU, open another page | Yerdos Yerentalov (POCO F9 Ultra, Chrome) | Pass: everything opens; all text changes and the language stays across pages |
| M-03 | Open the 3 game links, the jam result image, LinkedIn and itch.io | Yerdos Yerentalov | Pass: all links open; jam result visible and opens |
| M-04 | Contact: privacy statement present, no email or phone | Yerdos Yerentalov | Pass: LinkedIn and itch.io open; no email or phone shown |
| M-05 | Keyboard only (Tab / Enter / Escape) on Home and Contact | Alexey | Pass |
| M-06 | Wrong address (`/abc`) shows the 404 page; overall look on a phone | Yerdos Yerentalov (POCO F9 Ultra, Chrome) | Pass: "Page not found" shown; "everything looks fine" |
| M-07 | Independent walkthrough of the live site | Dauitkhan Seitzhapar | Pass: "everything works well" |

**Defects found in manual testing:** none. Both testers used the live HTTPS site. Defects found earlier by the automated and live checks (contrast, menu label, 404, favicon, arrow spacing, the cookie statement) were already fixed before manual testing.

## Security review

| Area | Finding / action |
|---|---|
| Attack surface | Static files only: no server code, database, forms or login |
| XSS | Translations use `textContent`; `?lang` is checked against a whitelist |
| Transport | HTTPS valid; proxy-aware HTTPS redirect in `.htaccess` (tested, no loop) |
| Headers | CSP `default-src 'self'` sent as an HTTP header (the meta-tag version can't set `frame-ancestors`), plus nosniff, X-Frame-Options, Referrer-Policy and Permissions-Policy |
| Tabnabbing | Every external link uses `rel="noopener noreferrer"` |
| Secret handling and leakage | No API keys or tokens exist; FTP password never stored or typed by AI; `Options -Indexes`; `tests/`, `docs/`, README, AGENTS and package files blocked even if uploaded |
| Privacy | No grades, ID, phone, email or address; the host's `__test` cookie is disclosed |
| Dependencies | No runtime dependencies; Playwright and axe are dev-only and not deployed |
| Input validation | The only input is `?lang`, accepted only if it is `en`, `ru` or `kk`; there are no forms (TC-16) |
| Authentication | Not used: there is no private content, so there is no login and no threat surface |
| Graceful failure | Without JS the English HTML still reads; storage errors are caught; a missing dictionary is ignored; unknown URLs show the 404 page; missing images keep their alt text |
| Backup | Source on GitHub (tag `v1.0.0`) + local clone + release ZIP; the site can be re-uploaded in minutes |
