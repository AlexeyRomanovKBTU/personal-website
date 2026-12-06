# AGENTS.md — instructions for AI coding agents

Context for any AI assistant (Bolt, Claude, Copilot, …) working in this repository.

## Project

A static personal website for Alexey Romanov, a 3rd-year Computer Systems and Software student at KBTU. It is hosted on InfinityFree at https://alexey-romanov.free.nf and comes in three languages: English (`en`), Russian (`ru`) and Kazakh (`kk`, Cyrillic).

## Scope

In scope: home (intro, photo, about, future plans), education (KBTU, previous schools, completed and current subjects with descriptions), projects (3 itch.io games, Jame Gam #38 result, hobbies and extracurricular activities), contact (LinkedIn, itch.io, privacy statement), a 404 page, and three languages.
Out of scope: login, forms, blog, CMS, database, analytics, a custom domain, paid services.

## Hard rules

- **Static only.** HTML + CSS + vanilla JS. No frameworks, bundlers, npm runtime dependencies, CDNs, external fonts or third-party scripts.
- **Relative paths** in the four main pages. `404.html` is the exception: it uses absolute `/…` paths because it is served at any URL.
- **Never invent facts.** Don't add awards, skills, dates, numbers, testimonials, links or projects that are not already in the site or given by the owner. If text is missing, ask; don't make it up.
- **Privacy.** Never add grades, GPA, student ID, phone, email, home address, a contact form, cookies, analytics or tracking.
- **Every visible string lives in `js/i18n.js`** and must exist in all three languages with the same key. The English text is also kept in the HTML as a no-JS fallback.
- Kazakh and Russian text written by AI must be marked for review by the owner before release.
- Credit third-party assets (Purr-fect Smoke: sprite by 9e0, tileset by IncolGames).

## Conventions

- Translatable text: `data-i18n="section.key"`. Attributes: `data-i18n-attr="alt:images.key"`.
- Decorative icons (↗ ↓) stay **outside** translated elements in `<span aria-hidden="true">`.
- The accessible name must contain the visible label (WCAG 2.5.3). Don't put an `aria-label` on a control with visible text.
- Text colours must reach 4.5:1 contrast on every background they appear on (white, `--neutral-100`, `--primary-100`).
- Animations only through `[data-reveal]`. They are disabled by `prefers-reduced-motion`.
- External links: `target="_blank" rel="noopener noreferrer"`.

## Acceptance criteria (from docs/01_requirements.md)

- AC-01/02: pressing EN/RU/KZ on any page translates all text, sets `<html lang>`, and the choice persists across pages.
- AC-03: `?lang=ru|kk|en` opens the page in that language; invalid values are ignored.
- AC-04: Education shows KBTU (school, programme 6B06102, year), previous schools and grouped subjects with descriptions, and no grades.
- AC-05/06: game links open itch.io in a new tab; the jam result and art credits are visible.
- AC-07/08: Contact shows LinkedIn and itch.io, no email/phone/address, and a privacy statement.
- AC-09: no horizontal scroll at 320–1920 px; the menu button works on small screens.
- AC-10: the first Tab stop is "Skip to content"; focus is visible; 0 axe-core WCAG 2.1 AA violations.

## Commands

```bash
npm install          # dev tools only (Playwright, axe-core, html-validate)
npm run serve        # http://localhost:8080, 404.html for unknown paths
npm test             # 16 automated checks (needs npm run serve in another terminal)
npm run validate     # HTML validation
npm run zip          # site-deploy.zip for InfinityFree "Upload & Unzip"
```

## Before you finish

```bash
node tests/serve.mjs 8080 &
node tests/site.test.mjs      # must print 16/16 passed
npx html-validate *.html      # must print nothing
```

Keep commits small, with a message that says what changed and why.
