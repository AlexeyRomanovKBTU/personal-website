# T3. Design

## Sitemap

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

Every page carries the same header (name, navigation, EN/RU/KZ switch) and footer, so any page is one click from any other and the language can be changed everywhere.

## Wireframes

**Desktop (≥ 768 px)**

```
+--------------------------------------------------------------+
| Alexey Romanov     Home  Education  Projects  Contact  EN RU KZ |
+--------------------------------------------------------------+
|                                                              |
|   +--------+   Alexey Romanov                                |
|   | photo  |   Third-year Computer Systems and Software      |
|   |        |   student at KBTU and aspiring game developer.  |
|   +--------+                                                 |
|                                                              |
|   About ........................................             |
|   Future plans .................................             |
|                                                              |
+--------------------------------------------------------------+
| © 2026 Alexey Romanov                                        |
+--------------------------------------------------------------+
```

**Mobile (< 768 px)**

```
+----------------------+
| Alexey Romanov  [≡]  |
| EN  RU  KZ           |
+----------------------+
|   +------------+     |
|   |   photo    |     |
|   +------------+     |
| Alexey Romanov       |
| Third-year ...       |
| About ......         |
| Future plans ...     |
+----------------------+
| © 2026 A. Romanov    |
+----------------------+
 [≡] opens: Home / Education / Projects / Contact
```

## Use-case diagram (Mermaid)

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

## Sequence diagram: language switch (Mermaid)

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

## Component / class diagram (Mermaid)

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

## Architecture and language switching

- **Architecture:** four static HTML pages that share one stylesheet and two scripts. There is no server code, database or build step, so the folder can be uploaded to InfinityFree's `htdocs` exactly as it is.
- **Content:** the English text is also written into the HTML, so a page is readable even if JavaScript fails. Every translatable element has `data-i18n="key"`, and attributes use `data-i18n-alt`/`data-i18n-aria`.
- **Switching:** `main.js` picks the language from `?lang=`, then `localStorage`, then defaults to `en`. It replaces the text of every keyed element from `window.I18N[lang]` and sets `<html lang>`, `<title>` and the meta description. It also marks the active button with `aria-pressed="true"` and saves the choice. Links between pages keep working because the choice is stored.

## Design decisions

**DD-1. One HTML set + JS dictionary vs. three copies of every page (`/en/`, `/ru/`, `/kk/`).**
Chosen: one set with a JS dictionary.
- *Pros:* one place per layout change; the switch is instant with no page reload; it matches the required "switch from every page"; it is easy to check that the three languages have the same keys.
- *Cons:* search engines see the English HTML mostly; it needs JavaScript for RU/KK (English is the no-JS fallback).
- *Trade-off accepted:* this is a personal site, not an SEO product, and it is far easier to maintain.

**DD-2. No contact form; links to LinkedIn and itch.io instead.**
- *Pros:* no personal data is collected, there is no spam or backend, it works on free static hosting, and the privacy statement stays simple and true.
- *Cons:* a visitor needs a LinkedIn or itch.io account to message me.
- *Trade-off accepted:* privacy and zero maintenance matter more than convenience for this audience.

**DD-3 (minor). Plain HTML/CSS/JS instead of React/Vite (Bolt's default).**
It needs no build step, the files are small, and it uploads directly to InfinityFree. The cost is some repeated header and footer markup across four pages.
