# T1. Requirements, backlog and iterations

**Product goal:** a small, honest, three-language portfolio (English, Russian, Kazakh) that introduces my studies and games.

## Audience, goals, scope, constraints, risks and exclusions (set before generating code)

| | |
|---|---|
| **Target audience** | Instructors and TAs, groupmates, recruiters, game-jam organisers; Kazakh-, Russian- and English-speaking visitors on desktop and phones |
| **User goals** | Learn who I am; see my education and completed subjects; open and play my games; check my jam result; contact me safely |
| **Scope (in)** | Home, Education, Projects, Contact, a 404 page; EN/RU/KK; responsive and accessible; InfinityFree free subdomain over HTTPS |
| **Constraints** | Free tools only (Bolt.new free tokens, InfinityFree free plan; nothing bought); static hosting without a build step; individual work; truthful content only; deadline 6 Dec 2026 |
| **Risks** | AI-invented facts; translation quality; privacy leaks from the transcript; free-host limits and downtime; DNS delay for a new subdomain; running out of Bolt's daily free tokens |
| **Exclusions** | Login/authentication (optional in the brief; I have no private content to protect), contact form, blog/CMS, database, analytics, custom domain, grades, student ID, phone, email, address |

## Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | The home page shows name, photo, intro, about and future plans | Must |
| FR-02 | Every page has an EN / RU / KZ selector that switches all visible text | Must |
| FR-03 | The language is remembered (localStorage) and can be set with `?lang=en/ru/kk` | Must |
| FR-04 | Switching sets `<html lang>`, `<title>` and the meta description | Must |
| FR-05 | The education page lists KBTU (school, programme 6B06102, year), Humber College and Gymnasium No. 56 | Must |
| FR-06 | Completed subjects are grouped, each with a description, plus current subjects. No grades. | Must |
| FR-07 | The projects page shows the 3 itch.io games with descriptions, links and third-party credits | Must |
| FR-08 | The Jame Gam #38 achievement is shown with evidence, plus hobbies | Must |
| FR-09 | The contact page has LinkedIn and itch.io links (new tab, `noopener noreferrer`) and a privacy statement | Must |
| FR-10 | Navigation marks the current page and collapses into a menu button on small screens | Must |
| FR-11 | Unknown URLs show a friendly 404 page | Should |

## Non-functional requirements

| ID | Requirement | Measure |
|---|---|---|
| NFR-01 | Responsive | No horizontal scroll from 320 px to 1920 px |
| NFR-02 | Accessible | WCAG 2.1 AA: landmarks, skip link, focus, alt text, contrast ≥ 4.5:1; 0 axe violations |
| NFR-03 | Fast | Static files only, total weight < 1 MB |
| NFR-04 | Private | No forms, trackers or analytics; no grades, ID, phone, email or address |
| NFR-05 | Secure | HTTPS; security headers; safe external links |
| NFR-06 | Portable | Plain HTML/CSS/JS, relative paths, no build step (InfinityFree) |
| NFR-07 | Internationalised | UTF-8; three complete languages; RU/KK reviewed by me |
| NFR-08 | Compatible | Current Chrome, Firefox, Edge, mobile browsers |
| NFR-09 | Usable | Same header on every page; any page reachable in one click; switching language keeps you on the same page |
| NFR-10 | Maintainable | All text in one dictionary file, one stylesheet, small functions; README + AGENTS.md; automated tests run with one command |

## User stories and acceptance criteria

| Story | Acceptance criteria (Given / When / Then) |
|---|---|
| **US-01** As a Kazakh-speaking visitor I want to read the site in Kazakh. | **AC-01** *Given* any page in English, *when* I press KZ, *then* all text is Kazakh and `<html lang="kk">`. **AC-02** *Given* I chose Kazakh, *when* I open another page or reload, *then* it stays Kazakh. |
| **US-02** As a groupmate I want to share a link that opens in Russian. | **AC-03** *Given* a URL with `?lang=ru`, *when* it loads, *then* the page is Russian. |
| **US-03** As an instructor I want to see my education and completed subjects. | **AC-04** *Given* the Education page, *then* I see KBTU (school, programme, year), previous education and grouped subjects with descriptions and no grades. |
| **US-04** As a jam organiser I want to see my games and results. | **AC-05** *Given* Projects, *when* I click a game, *then* its itch.io page opens in a new tab. **AC-06** *Then* I see the Jame Gam #38 result and the art credits. |
| **US-05** As a recruiter I want to contact Alexey safely. | **AC-07** *Given* Contact, *then* I see LinkedIn and itch.io and no email, phone or address. **AC-08** *Then* I see a privacy statement. |
| **US-06** As a mobile visitor I want the site to fit my screen. | **AC-09** *Given* a 360 px screen, *then* there is no horizontal scroll and the menu button opens the navigation. |
| **US-07** As a keyboard user I want to reach every control. | **AC-10** *Given* any page, *when* I press Tab, *then* the first stop is "Skip to content", focus is visible and every control is reachable. |

## Backlog and iterations

| # | Item | Covers | Priority | Iteration |
|---|---|---|---|---|
| B-01 | Generate the static skeleton with Bolt (4 pages, CSS, JS) | FR-01, FR-10, NFR-06 | Must | 1 |
| B-02 | i18n engine: dictionary, switcher, `lang`, title, meta, storage, `?lang` | FR-02–04 | Must | 1 |
| B-03 | Real content: education, subjects, projects, achievement, contact | FR-05–09 | Must | 1 |
| B-04 | Remove invented or unused content | NFR-04 | Must | 1 |
| B-05 | Owner review of the RU/KK translations | NFR-07 | Must | 2 |
| B-06 | Accessibility and responsive fixes (from review and tests) | NFR-01, 02 | Must | 2 |
| B-10 | Deploy to InfinityFree, test the public URL, tag the release | NFR-05, 06 | Must | 2 |
| B-08 | Automated checks (Playwright, axe-core, html-validate) | NFR-02, 07, 10 | Should | 2 |
| B-09 | Agent code review and fixes | all | Should | 2 |
| B-07 | 404 page, `.htaccess` (HTTPS, headers), favicon | FR-11, NFR-05 | Should | 2 |
| B-11 | v1.1: smaller images with width/height, sitemap.xml | NFR-03 | Could | next |

**Iteration 1, "Working site":** B-01 to B-04. Exit: four pages in three languages with real content only (commits `1e1f558`, `1d456a0`).
**Iteration 2, "Quality and launch":** B-05 to B-10. Exit: live over HTTPS, all tests pass, `v1.0.0` tagged (commits `e6fc52f` … final).

## Supervision checkpoints: what I reviewed and what changed

| Checkpoint | Reviewed | What changed afterwards |
|---|---|---|
| CP-01 Requirements | Scope, public/private content, stories, criteria, backlog | Decided: no contact form, no grades or ID, subject names only; 404 page added as a "Should" |
| CP-02 Design | Sitemap, wireframes, UML, multilingual plan | Chose one HTML set + JS dictionary (DD-1) and `localStorage` + `?lang`; plain HTML instead of Bolt's default React/Vite |
| CP-03 Prototype | Bolt's first version, repository structure, risks | Removed invented headings, Bolt's `og:image` and the Vite starter (`1d456a0`) |
| CP-04 Quality | Traceability, tests (11/15 on v1), agent review | Review fixes, contrast, WCAG 2.5.3, Escape, 404, headers (`e6fc52f`, `b0b00b5`) → 15/15 |
| CP-05 Launch | Public URL, evidence, reflection | Live checks found the host cookie and a spacing bug (`a709441`, `66830ac`). A final re-check against the brief added the extracurricular section, a forms test, LICENSE and package.json (`493c065`, `b53a194`) → 16/16 |
