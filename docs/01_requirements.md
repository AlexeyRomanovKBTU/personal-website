# T1. Requirements, backlog and iterations

**Product:** personal website of Alexey Romanov (KBTU, Computer Systems and Software, 3rd year).
**Audience:** instructors and groupmates, recruiters and game-jam organisers, Kazakh-, Russian- and English-speaking visitors.
**Goal:** a small, honest, three-language portfolio that introduces my studies and my games.

## Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | The home page shows my name, photo, a one-sentence introduction, an about paragraph and my future plans. | Must |
| FR-02 | Every page has a language selector (EN / RU / KZ) that switches all visible text without leaving the page. | Must |
| FR-03 | The chosen language is remembered (localStorage) and can be set by a `?lang=en/ru/kk` URL parameter. | Must |
| FR-04 | On a language switch the page sets `<html lang>`, the `<title>` and the meta description in that language. | Must |
| FR-05 | The education page lists KBTU (school, programme 6B06102, year), Humber College and Gymnasium No. 56. | Must |
| FR-06 | The education page lists completed subjects grouped by area, each with a short description, and the subjects in progress. No grades. | Must |
| FR-07 | The projects page shows my three itch.io games with descriptions, links and credits for third-party art. | Must |
| FR-08 | The projects page shows the Jame Gam #38 achievement with evidence, and my hobbies. | Must |
| FR-09 | The contact page offers LinkedIn and itch.io links (new tab, `rel="noopener noreferrer"`) and a privacy statement. | Must |
| FR-10 | A navigation bar links all four pages and marks the current page; on small screens it collapses into a menu button. | Must |
| FR-11 | Unknown URLs show a friendly 404 page with a link home. | Should |

## Non-functional requirements

| ID | Requirement | Measure |
|---|---|---|
| NFR-01 | Usability on all screen sizes | No horizontal scroll from 320 px to 1920 px wide |
| NFR-02 | Accessibility | WCAG 2.1 AA: landmarks, skip link, visible focus, alt text, contrast ≥ 4.5:1; Lighthouse Accessibility ≥ 90 |
| NFR-03 | Performance | Static files only, total page weight < 1 MB, Lighthouse Performance ≥ 90 on desktop |
| NFR-04 | Privacy | No forms, cookies, trackers, analytics; no grades, ID, phone, email or address published |
| NFR-05 | Security | HTTPS on the public URL; no inline secrets; external links use `noopener noreferrer` |
| NFR-06 | Portability and hosting | Plain HTML/CSS/JS, relative paths, runs on InfinityFree free hosting with no build step |
| NFR-07 | Internationalisation | UTF-8 everywhere; all three languages complete; Kazakh and Russian reviewed by the owner |
| NFR-08 | Compatibility | Works in current Chrome, Firefox, Edge and mobile Chrome/Safari |

## User stories and acceptance criteria

**US-01. Read in my language.** As a Kazakh-speaking visitor, I want to switch the site to Kazakh so that I can read it comfortably.
- AC-01. *Given* I am on any page in English, *when* I press "KZ", *then* all text is shown in Kazakh and `<html lang="kk">`.
- AC-02. *Given* I chose Kazakh, *when* I open another page or reload, *then* it opens in Kazakh.

**US-02. Share a link in a chosen language.** As a groupmate, I want to send a link that opens in Russian so that my friend does not have to switch.
- AC-03. *Given* the URL ends with `?lang=ru`, *when* the page loads, *then* it is shown in Russian.

**US-03. Learn about the education.** As an instructor, I want to see where Alexey studies and what he has completed so that I understand his background.
- AC-04. *Given* I open the Education page, *when* it loads, *then* I see KBTU with school, programme and year, previous education, and grouped completed subjects with descriptions and no grades.

**US-04. See the games.** As a game-jam organiser or recruiter, I want to see Alexey's games and results so that I can judge his work.
- AC-05. *Given* I open the Projects page, *when* I click a game link, *then* its itch.io page opens in a new tab.
- AC-06. *Given* I open the Projects page, *then* I see the Jame Gam #38 result and the credits for third-party art.

**US-05. Contact safely.** As a recruiter, I want a way to contact Alexey so that I can reach out without him publishing private data.
- AC-07. *Given* I open the Contact page, *then* I see LinkedIn and itch.io links and no email, phone or address.
- AC-08. *Given* I open the Contact page, *then* I see a privacy statement saying no personal data is collected.

**US-06. Use a phone.** As a mobile visitor, I want the site to fit my screen so that I can read it without zooming.
- AC-09. *Given* a 360 px wide screen, *when* I open any page, *then* there is no horizontal scroll and the menu button opens the navigation.

**US-07. Use a keyboard or screen reader.** As a keyboard user, I want to reach every link and button so that I can use the site without a mouse.
- AC-10. *Given* I press Tab on any page, *then* the first stop is "Skip to content", the focus is always visible and every control is reachable.

## Backlog

| # | Item | Covers | Estimate | Iteration |
|---|---|---|---|---|
| B-01 | Generate static skeleton with Bolt (4 pages, CSS, JS) | FR-01, FR-10, NFR-06 | 1 h | 1 |
| B-02 | i18n engine: dictionary, switcher, `lang`, title, meta, storage, `?lang` | FR-02–FR-04 | 1 h | 1 |
| B-03 | Fill real content (education, subjects, projects, achievement, contact) | FR-05–FR-09 | 1 h | 1 |
| B-04 | Remove invented or unused content; check facts against sources | NFR-04 | 0.5 h | 1 |
| B-05 | Review RU/KK translations with the owner | NFR-07 | 0.5 h | 2 |
| B-06 | Accessibility and responsive fixes | NFR-01, NFR-02 | 1 h | 2 |
| B-07 | 404 page, `.htaccess` (HTTPS redirect, headers) | FR-11, NFR-05 | 0.5 h | 2 |
| B-08 | Automated checks (HTML validation, link check, i18n key parity, Lighthouse) | NFR-02, NFR-03, NFR-07 | 1 h | 2 |
| B-09 | Agent code review and fixes | all | 0.5 h | 2 |
| B-10 | Deploy to InfinityFree, test public URL, tag release | NFR-05, NFR-06 | 1 h | 2 |

## Iterations

**Iteration 1 – "Working site" (Nov 30 – Dec 3):** B-01 to B-04. Exit criterion: all four pages open locally in three languages with real content only.

**Iteration 2 – "Quality and launch" (Dec 4 – Dec 6):** B-05 to B-10. Exit criterion: the site is live over HTTPS, all tests pass, release `v1.0.0` tagged.
