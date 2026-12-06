# T2. Content inventory, privacy and ethics

Text items exist in **all three languages** (EN/RU/KK). Images are language-neutral, and their alt text exists in all three.

| # | Item | Source | Owner / licence | Status |
|---|---|---|---|---|
| C-01 | Name, intro, about, plans | Written by me | Me | Public |
| C-02 | Portrait `assets/photo.png` | My own photo | Me | Public |
| C-03 | KBTU school, programme 6B06102, year | My knowledge | Me | Public |
| C-04 | Humber College, Gymnasium No. 56 | My knowledge | Me | Public |
| C-05 | Subject names | My transcript (names only) | Me | Public |
| C-06 | Subject descriptions | Drafted with AI, checked by me | Me | Public |
| C-07 | Game descriptions and links | My itch.io pages | Me | Public |
| C-08 | `assets/purrfect-smoke.png` | Crop of my game's itch.io cover | My game. Sprite by 9e0 ("Cute Legends Cat Heroes") and tileset by IncolGames, both credited | Public with credits |
| C-09 | `assets/jam-result.png` | Screenshot of the Jame Gam #38 results page on itch.io | Shows my own entry; used as evidence | Public |
| C-10 | LinkedIn and itch.io URLs | My public profiles | Me | Public |
| C-11 | Privacy statement | Written by me | Me | Public |
| C-12 | RU and KK translations | Bolt, reviewed by me | Me | Public |
| C-13 | `favicon.svg` ("AR" monogram) | Made for this site | Me (MIT, with the code) | Public |
| C-14 | Arrow icons ↗ ↓ | Unicode characters, no icon library | No licence needed | Public |

**Public:** name, photo, university, programme and year, previous schools, subject names, games, jam result, LinkedIn, itch.io.
**Private (kept off the site):** student ID, grades/GPA, the transcript file, date of birth, phone, personal email, address, groupmates' names.
**Other people:** the site publishes no information or photos of other people. The jam screenshot shows only my own entry and its public rankings, and teammates or groupmates are not named on the site. My groupmates Yerdos Yerentalov and Dauitkhan Seitzhapar agreed to be named as testers in this report.
**Omitted on purpose:** the transcript PDF, a contact form (it would collect data), analytics, testimonials (none exist, and inventing them would be dishonest).

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| **Oversharing:** grades or the student ID copied from the transcript | Medium | High | Only subject names are used; the transcript is not uploaded; automated test TC-14 searches the pages for the ID, "GPA" and "grade" |
| **False claims:** AI invents facts (awards, skills, slogans) | High | Medium | The prompt forbids it; every sentence checked against C-01…C-12; 3 invented headings removed (`1d456a0`) |
| Spam from a published email or phone | Medium | Medium | No email or phone; contact through LinkedIn and itch.io only |
| **Copyright:** third-party art without credit | Medium | Medium | Credits next to the screenshot and in LICENSE |
| Wrong Kazakh/Russian translation | Medium | Medium | I reviewed all 137 strings (side-by-side sheet) before release |
| Tracking without consent | Low | Medium | No cookies, analytics or third-party scripts. The host's `__test` anti-bot cookie is disclosed (`a709441`) |
| Bias in generated text (self-promotion, stereotyped or unnatural wording) | Medium | Medium | Replaced AI marketing phrases with neutral facts; subject descriptions kept short and factual; every RU/KK string reviewed by me |
| Account security (Bolt, GitHub, InfinityFree) | Low | High | I enter my own passwords; the AI never typed or stored credentials; no secrets or FTP password in the repo; I recommend 2FA on GitHub |

**Safe contact method:** visitors message me through **LinkedIn** or **itch.io**. Both platforms filter spam, so I don't publish an email address or phone number, and the site stores nothing about visitors.
