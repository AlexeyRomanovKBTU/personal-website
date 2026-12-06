# T3. Design

## Sitemap

```mermaid
graph TD
  H[Home<br/>index.html<br/>intro · photo · about · future plans]
  E[Education<br/>education.html<br/>KBTU · previous schools · subjects]
  P[Projects<br/>projects.html<br/>games · achievement · hobbies]
  C[Contact<br/>contact.html<br/>LinkedIn · itch.io · privacy]
  N[404.html]
  H --- E
  H --- P
  H --- C
  E --- P
  P --- C
  P -. external .-> I[(itch.io)]
  C -. external .-> L[(LinkedIn)]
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

## Use-case diagram (PlantUML)

```plantuml
@startuml
left to right direction
actor Visitor
actor "Site owner" as Owner
rectangle "Personal website" {
  usecase "Read pages" as UC1
  usecase "Switch language" as UC2
  usecase "Open shared ?lang link" as UC3
  usecase "Open game on itch.io" as UC4
  usecase "Contact via LinkedIn" as UC5
  usecase "Read privacy statement" as UC6
  usecase "Update content and deploy" as UC7
}
Visitor --> UC1
Visitor --> UC2
Visitor --> UC3
Visitor --> UC4
Visitor --> UC5
Visitor --> UC6
Owner --> UC7
UC3 ..> UC2 : <<include>>
@enduml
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
  B->>M: DOMContentLoaded
  M->>M: lang = ?lang || S.lang || "en"
  M->>D: I18N[lang]
  M->>B: set textContent of every [data-i18n], alt, title, meta, html lang
  V->>B: click "RU"
  B->>M: click handler
  M->>S: setItem("lang","ru")
  M->>D: I18N.ru
  M->>B: re-render texts, aria-pressed on RU
```

## Component diagram (PlantUML)

```plantuml
@startuml
package "Static site (InfinityFree)" {
  [index.html] as IDX
  [education.html] as EDU
  [projects.html] as PRJ
  [contact.html] as CON
  [404.html] as NF
  [css/style.css] as CSS
  [js/i18n.js\nwindow.I18N {en,ru,kk}] as I18N
  [js/main.js\napplyLang(), nav toggle, reveal] as MAIN
  folder assets
  [.htaccess\nHTTPS redirect, headers, 404] as HT
}
IDX ..> CSS
IDX ..> I18N
IDX ..> MAIN
EDU ..> MAIN
PRJ ..> MAIN
CON ..> MAIN
MAIN ..> I18N : reads
MAIN ..> [localStorage] : lang
PRJ ..> assets
IDX ..> assets
HT ..> NF
@enduml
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
