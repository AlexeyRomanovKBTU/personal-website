# T3. Design

## Sitemap

![Sitemap: four pages linked through the shared header, 404 page, external links](diagrams/sitemap.png)

## Wireframes





**Desktop (≥ 800 px)**

```
+------------------------------------------------------+
| (AR) Alexey Romanov  Home About Education Projects    |
|                      Contact           [EN|RU|KZ]     |
+------------------------------------------------------+
|  EYEBROW                          +----------+       |
|  Alexey                           |  photo   |       |
|  Romanov                          |          |       |
|  Third-year ... student ...       +----------+       |
|  [View projects]  More about me ↓                    |
|------------------------------------------------------|
|  ABOUT / heading     |  paragraph, link ↗            |
|  FUTURE PLANS card   |  text, link ↗                 |
+------------------------------------------------------+
| © 2026 Alexey Romanov        Current language: ...   |
+------------------------------------------------------+
```





**Mobile (< 800 px)**

```
+------------------------+
| (AR) Alexey R.  ☰ Menu |
+------------------------+
|  EYEBROW               |
|  Alexey                |
|  Romanov               |
|  intro text            |
|  [ View projects ]     |
|  More about me ↓       |
|  +------------------+  |
|  |      photo       |  |
|  +------------------+  |
|  About / Plans stacked |
+------------------------+
 ☰ opens a panel:
 Home / About / Education
 Projects / Contact
 [EN|RU|KZ]
```





## Use-case diagram (Mermaid)

![Use-case diagram](diagrams/usecase.png)

## Sequence diagram: language switch (Mermaid)

![Sequence diagram: language switch](diagrams/sequence.png)

## Component / class diagram (Mermaid)

![Component diagram](diagrams/component.png)

The Mermaid sources are in `docs/diagrams/*.mmd`.

## Architecture and language switching

- **Architecture.** Four static pages and a 404 page share one stylesheet and two scripts. There is no server code, database or build step; the folder is uploaded to InfinityFree's `htdocs` exactly as it is. `.htaccess` adds the HTTPS redirect, the 404 handler and security headers.
- **Content.** The English text is written in the HTML too, so pages read without JavaScript. Translatable elements have `data-i18n="key"`; attributes use `data-i18n-attr="alt:key"`.
- **Switching.** `main.js` picks the language from `?lang=`, then `localStorage`, then `en`. It replaces each keyed element's text from `window.I18N[lang]` with `textContent` (never `innerHTML`) and sets `<html lang>`, `<title>`, the meta description and `aria-pressed`. A click updates the URL with `history.replaceState` and saves the choice, so other pages open in the same language.

## Navigation and storage approach

- **Navigation:** the same header on every page holds the brand link to Home, five links (Home, About, Education, Projects, Contact) and the language group. The current page gets `aria-current="page"`. Below 800 px the links collapse into a ☰ button with `aria-expanded`, which Escape closes. A skip link jumps to `<main>`. Unknown URLs go to the 404 page, which links back home.
- **Content storage:** all visible text lives in `js/i18n.js`, with the English text also in the HTML; images live in `assets/`. There is no database or server-side storage.
- **Visitor storage:** a single `localStorage` key (`language`), read and written through a try/catch wrapper.
- **Source storage and backup:** the GitHub repository (tag `v1.0.0`) is the source of truth, with a local clone and the release ZIP as backups. InfinityFree `htdocs` only holds the deployed copy.

## Reused components and licences

| Component | Where | Licence |
|---|---|---|
| Bolt.new output | First version of all code (`1e1f558`), then changed by me | Generated for me; my repo is under MIT |
| Sprite by 9e0, tileset by IncolGames | Inside the Purr-fect Smoke screenshot | Asset-pack terms on itch.io; credited on the site |
| System font stack, Unicode arrows | CSS, links | No licence needed |
| Playwright | Tests (dev only, not deployed) | Apache-2.0 |
| axe-core / @axe-core/playwright | Accessibility tests (dev only) | MPL-2.0 |
| html-validate | HTML validation (dev only) | MIT |
| Mermaid | Rendering the docs diagrams only | MIT |

My own code is MIT-licensed; my personal content is all rights reserved (`LICENSE`).

## Design decisions

**DD-1. One HTML set with a JS dictionary, rather than three copies of every page (`/en`, `/ru`, `/kk`).**
*For:* one place for each layout change; instant switching on every page; an automated test can prove the three languages have the same 139 keys. *Against:* search engines mainly see English, and RU/KK need JavaScript. *Accepted* because this is a small personal site where maintenance matters more than SEO.

**DD-2. No contact form; LinkedIn and itch.io links instead.**
*For:* no personal data is collected, there is no spam or backend, it works on free static hosting, and the privacy statement stays true. *Against:* visitors need an account on one of those platforms to message me. *Accepted:* privacy and zero maintenance come first.

## Diagram sources (Mermaid)

### Sitemap

```mermaid
graph TD
  H["Home<br/>index.html<br/>intro · photo · about · future plans"]
  E["Education<br/>education.html<br/>KBTU · previous schools · subjects"]
  P["Projects<br/>projects.html<br/>games · achievement · hobbies"]
  C["Contact<br/>contact.html<br/>LinkedIn · itch.io · privacy"]
  N["404.html<br/>any unknown URL"]
  H --- E
  H --- P
  H --- C
  E --- P
  P --- C
  P -. external .-> I[("itch.io")]
  C -. external .-> L[("LinkedIn")]
```

### Use case

```mermaid
flowchart LR
  V(["👤 Visitor"])
  O(["👤 Site owner"])
  subgraph S["Personal website"]
    UC1(("Read pages"))
    UC2(("Switch language"))
    UC3(("Open shared ?lang link"))
    UC4(("Open game on itch.io"))
    UC5(("Contact via LinkedIn"))
    UC6(("Read privacy statement"))
    UC7(("Update content and deploy"))
  end
  V --- UC1
  V --- UC2
  V --- UC3
  V --- UC4
  V --- UC5
  V --- UC6
  O --- UC7
  UC3 -. "«include»" .-> UC2
```

### Sequence: language switch

```mermaid
sequenceDiagram
  actor V as Visitor
  participant B as Browser (page)
  participant M as main.js
  participant D as i18n.js (window.I18N)
  participant S as localStorage
  V->>B: open page (optional ?lang=kk)
  B->>M: script runs (initialize)
  M->>S: get("language") (safe, try/catch)
  M->>M: lang = ?lang || saved || "en"
  M->>D: I18N[lang]
  M->>B: textContent of [data-i18n], alt, title, meta, html lang
  V->>B: click "RU"
  B->>M: selectLanguage("ru")
  M->>B: history.replaceState(?lang=ru)
  M->>D: I18N.ru
  M->>B: re-render, aria-pressed on RU
  M->>S: set("language","ru")
```

### Component / class

```mermaid
classDiagram
  direction LR
  class HTMLPage {
    <<index / education / projects / contact / 404>>
    data-page
    data-i18n elements
    EN/RU/KZ buttons
  }
  class main_js {
    initialize()
    getInitialLanguage()
    getLanguageFromSearch(search)
    renderLanguage(lang)
    selectLanguage(lang)
    setupNavigation()
  }
  class i18n_js {
    window.I18N
    en
    ru
    kk
  }
  class style_css {
    tokens, layout
    responsive, reduced motion
  }
  class SafeStorage {
    get(key)
    set(key, value)
  }
  class htaccess {
    HTTPS redirect
    ErrorDocument 404
    security headers
  }
  HTMLPage ..> style_css : link
  HTMLPage ..> i18n_js : script
  HTMLPage ..> main_js : script
  main_js --> i18n_js : reads
  main_js --> SafeStorage : uses
  SafeStorage ..> localStorage
  htaccess ..> HTMLPage : serves
```
