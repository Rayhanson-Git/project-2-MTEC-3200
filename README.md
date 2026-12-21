<p align="center">
  <img src="assets/logo.svg" alt="Handoff mark: on a persimmon tile, one hand passes a yellow parcel to another hand reaching in from the other side" width="112">
</p>

<h1 align="center">Handoff</h1>

<p align="center"><b>Request campus equipment, coordinate pickup, and keep loan status clear.</b></p>

<p align="center">
  <a href="https://github.com/Rayhanson-Git/project-2-MTEC-3200/actions/workflows/ci.yml"><img src="https://github.com/Rayhanson-Git/project-2-MTEC-3200/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/version-1.3.0-C8461F" alt="Version 1.3.0">
  <img src="https://img.shields.io/badge/Expo-SDK%2058-574A42" alt="Expo SDK 58">
  <img src="https://img.shields.io/badge/runs%20in-Expo%20Go-574A42" alt="Runs in Expo Go">
  <img src="https://img.shields.io/badge/Supabase-Auth%20%7C%20Postgres%20%7C%20Storage-574A42" alt="Supabase Auth, Postgres and Storage">
  <img src="https://img.shields.io/badge/tests-161-574A42" alt="161 tests">
  <img src="https://img.shields.io/badge/MTEC3200-Project%202-2A201B" alt="MTEC3200 Project 2">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-2A201B" alt="MIT licence"></a>
</p>

<p align="center">
  <a href="#about">About</a> ·
  <a href="#features">Features</a> ·
  <a href="#watch-and-try-it">Watch and try it</a> ·
  <a href="#the-problem">The problem</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="#project-structure">Structure</a> ·
  <a href="#project-documents">Course documents</a>
</p>

<p align="center">
  <img src="assets/hero.svg" alt="Handoff banner: the mark, the line 'Borrow campus gear, the easy way', a short description, seven campus interviews, three roles and five steps from request to return, drawings of a camera, an audio recorder and a light panel, and a phone showing the handoff pass for an approved camera loan, ready to pick up" width="100%">
</p>

## About

A photography student needed a camera for an assignment. She went to the lab, the professor who lends it was not there, and she had to come back the next day. Club officers told a different version of the same story: when one officer lent something out, the others did not know where it had gone.

Handoff is the app I built in response. A borrower finds a piece of campus equipment, picks a return time and sends a request before making the trip. The lender approves it with a pickup place, a time and directions, or declines it with a note. From then on everyone involved sees the same record: approved, collected, return reported, return confirmed. Collecting an item and confirming its return are separate steps that the lender or their staff record in person, because each one tells the next person something different.

The interviews also showed that flexible, informal loans often work well, so Handoff adds no penalties or campus-wide deadlines. It makes the loan visible and leaves the timing to the people involved.

**MTEC3200 Project 2 · Solo project by Harvey Rayhanson Chowdhury · Presented December 15, 2026.** Expo and React Native with TypeScript, running in Expo Go, with Supabase for sign-in, shared records and private photo storage.

Handoff is the selected product name. Earlier research and sketches use **Campus Equipment Lending**, and the first design commit used the working title **CampusLend**.

## Features

| Role | What they can do |
| --- | --- |
| **Borrower** | Search the campus catalog by title, lender, department, pickup location or category, in a grid or a list. Open a listing with its photos and lender, choose a return date and time, and send a request. Follow it in **My activity**, read the pickup place, time and directions after approval, add a "still using" update and report the return. |
| **Lender** | List equipment with a title, description, department, category, pickup location and up to four photos. Approve a request with a pickup location, appointment and directions, or decline it with a note. Record the handover and confirm receipt. |
| **Authorized staff** | See the lender's pending handoffs, record the physical handover and confirm receipt when the lender has authorized them. |
| **Everyone** | Create an account as a borrower or a lender, edit a profile with a photo, campus affiliation and bio, and keep contact details private. |

Every loan opens as a **handoff pass**: a plain headline for where it stands ("Ready to pick up", with the time and place under it), who it is from and to with a parcel that travels to whoever holds the item, a warm pickup card with where, when and directions, and a five-step progress stepper. The stepper grows when a loan steps forward, an approval or a confirmed return gets a small burst of confetti, and every animation stays still when the phone is set to reduce motion. The app follows the phone's light or dark appearance. Listings without a photo show a drawing for their category. The screens show loading, empty, unavailable, declined and failed-save states, and the database refuses any step taken out of order or by the wrong person.

<p align="center">
  <img src="assets/screens/home.webp" alt="Borrower home: a search field, counts of gear ready to borrow and active loans, and the next handoff, ready to pick up, with its time, place and progress" width="24%">
  <img src="assets/screens/browse.webp" alt="Browse equipment: search field, category and availability filters, a grid and list switch, and listings with category drawings and availability tags" width="24%">
  <img src="assets/screens/pickup.webp" alt="An approved camera loan as a handoff pass: Ready to pick up on Tuesday at 11:00 at the Photography Lab desk, from Photography Lab to you, and the pickup card with where, when, directions and the proposed return" width="24%">
  <img src="assets/screens/desk.webp" alt="Lending desk: tiles counting requests, pickups, loans out and returns, then the request and handoff queue with each loan's status and progress" width="24%">
</p>

<p align="center"><sub>Borrower home, the catalog, an approved pickup and the lending desk. Captured from the web build in class demo mode, which uses fictional records.</sub></p>

## Watch and try it

**Expo Go and video**

[Open the app on the demo Wi-Fi](exp://192.168.0.204:8081) · [Run on another network](#run-locally) · [Class 12 phone walkthrough](docs/testing/Handoff_Class12_Expo_Go_Walkthrough.mp4) · [Final iPhone pickup and reload check](docs/testing/final-device-check/reload-verification.mp4)

**Project materials**

[Final slides (PDF)](docs/presentation/Handoff.pdf) · [Reflection](reflection.md) · [Participant notes](docs/testing/participant-notes.md) · [System diagram](docs/design/system-diagram.png) · [Submission checklist](docs/process/submission-review.md)

The Expo Go link needs the development server running on the demo network. To try Handoff without a Supabase project, start the class demo described under [Run locally](#run-locally).

## The problem

Students and campus equipment lenders sometimes have difficulty coordinating access and establishing who currently holds an item because requests and loan information depend on individual availability, memory, and scattered records. This can lead to searching, waiting, or additional follow-up, even when equipment is eventually returned.

Successful informal loans are part of the evidence. The aim is to make coordination clearer while preserving the trust and flexible arrangements that already work.

**How might we help students and campus equipment lenders coordinate access and understand current loan status while preserving the ease and flexibility of informal borrowing?**

[Research synthesis](docs/research/synthesis/synthesis.md)

### Research foundation

Seven participants were interviewed, six outside my social circle. P1-P3 took part in a shared Zoom discussion on November 10, 2026. P4-P7 were interviewed individually in person on November 11, 2026. Shared incidents are counted once.

| Participant | Role | Experience |
| --- | --- | --- |
| [P1](docs/research/interviews/P1_2026-11-10.md) | Data Science Club president | Lending an ESP board and arranging a laptop loan |
| [P2](docs/research/interviews/P2_2026-11-10.md) | Data Science Club treasurer | Equipment visibility between officers |
| [P3](docs/research/interviews/P3_2026-11-10.md) | Data Science Club member | Borrowing and returning a laptop |
| [P4](docs/research/interviews/P4_2026-11-11.md) | Faculty and lab lender | Same-day laptop loan and personal notes |
| [P5](docs/research/interviews/P5_2026-11-11.md) | Photography Club student | Camera borrowing and access to the lender |
| [P6](docs/research/interviews/P6_2026-11-11.md) | Gaming Club manager | Informal sharing through Discord and in person |
| [P7](docs/research/interviews/P7_2026-11-11.md) | Student borrower | Webcam and keyboard loan for a hand-tracking project |

The journey map follows P5's delayed request. It is separate from her successful same-day camera loan.

### What we are designing

Handoff is a native app where students request equipment and campus lenders coordinate loans. Its core function is to keep requests, current loan status, and return updates visible to the people involved while allowing flexible borrowing arrangements.

| Person | Actions |
| --- | --- |
| Borrower | Find offered equipment, request it, read pickup instructions, and report a return |
| Lender | Add equipment and availability, approve or reject requests, add notes, and confirm returns |
| Authorized staff | Check an approval, record a physical handover, and confirm receipt when authorized by the lender |

Lenders enter their own equipment. Supabase holds the shared records so updates can reach the people involved across devices.

### Storyboard

The first panel begins with P5's camera-access difficulty. The later panels show a proposed experience, rather than an event that happened or a tested app.

![Handoff revised equipment-lending storyboard](docs/design/storyboard.png)

Feedback from P5 and P4 led to clearer pickup arrangements, staff-assisted handover, and short pickup and return notes. P5's note-section suggestion followed a question from the interviewer.

[Initial storyboard](docs/design/storyboard-initial.png) · [Feedback and documented changes](docs/design/storyboard-feedback.md)

## How it works

### Borrowing workflow

```mermaid
flowchart TD
    A["Borrower submits a request"] -->|"Request details"| B{"Lender reviews"}
    B -->|"Rejected, with a note"| C["Borrower sees the decision"]
    B -->|"Approved, with pickup instructions"| D["Awaiting collection"]
    D -->|"Physical handover recorded"| E["Equipment on loan"]
    E -->|"Still using, with a short note"| E
    E -->|"Borrower finishes using equipment"| F["Borrower reports return and adds a note"]
    F -->|"Lender or authorized staff checks receipt"| G["Return confirmed and loan closed"]
```

Approval and collection are separate. A reported return remains pending until receipt is confirmed. The borrower proposes a return time for each new request. The lender schedules pickup before that time. The app does not introduce universal penalties or lending deadlines.

The MVP covers equipment listings, requests, decisions, short notes, collection records, return reporting, and shared loan status. [Full MVP scope](docs/design/mvp.md)

### Shared storage

![Handoff system diagram](docs/design/system-diagram.png)

The Expo app submits signed-in actions to Supabase. Database policies limit who can read each loan, and the database checks roles and allowed status changes before saving. Listing fields and ordered photo paths live in Postgres. The JPEG files live in a private Supabase Storage bucket. The app reads those photos using the signed-in account’s permissions.

[System diagram source](docs/design/system-diagram.mmd) · [Platform decision](docs/design/platform-decision.md) · [Database schema](DATABASE-SCHEMA.md) · [What happens when I tap Send request?](docs/process/code-trace.md)

This diagram shows the running app. The [Snipe-IT analysis](docs/research/comparison/comparative-analysis.md) is a separate study of an existing product.

### In the code

- `src/demo.ts` holds the loan rules: which role can take which step from which status, request and pickup validation, and the listing checks. The same rules run before every save, and the Postgres function `handoff_loan_action` in `supabase/schema.sql` enforces them again on the server.
- `lib/supabase.ts` is the only network code. It signs in through Supabase Auth, reads and writes through the Data API with the signed-in user's token, and uploads resized JPEGs to private Storage.
- `src/use-handoff.ts` connects the screens to either Supabase or the class demo's in-memory records.
- `src/tokens.ts` holds the design system: a light and a dark palette, type, spacing, shapes and motion. `src/theme.tsx` picks the palette that matches the phone's appearance. `src/handoff-line.tsx` draws the pass's progress stepper and the small progress bars, and `src/motion.tsx` holds the animations, each of which checks the reduce-motion setting.

## Run locally

Use Node.js 22.13 or newer. Run `npm install`. Put your Supabase project URL and publishable key in `.env.local` at the repository root, then run `npm start` and open the project in the matching version of Expo Go. The Expo variables are `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Keep database credentials and demo passwords out of the repository. Use `npm run typecheck` to check the source.

For a phone on another network, start Expo with `npm start -- --tunnel` and use the Expo Go URL or QR code shown in the terminal. The Expo Go links require a running development server. For the browser version on the Mac, run `npm start -- --web` with the same Supabase configuration. The browser uses the same account and loan records as Expo Go.

**Class demo without Supabase.** Start Expo with `EXPO_PUBLIC_HANDOFF_CLASS_DEMO=1 npm start` (add `-- --web` for the browser). The development build then opens signed in with fictional records: six listings and three sample loans. The **Borrower** and **Lender** switch at the top of Home moves between the two views of the same in-memory records, and reloading the app resets them. Release builds ignore the setting.

For a new project, apply [the schema](supabase/schema.sql) once in the Supabase SQL Editor. Create four fictional demo users in Supabase Authentication, replace the four demo Auth UUIDs in [the seed script](supabase/seed.sql), then run it once. The [database schema](DATABASE-SCHEMA.md) describes the roles, stored records, and restart check.

Apply [the marketplace migration](supabase/marketplace-listings.sql) after the base schema. It adds listing descriptions, condition, and private photo storage. Existing listings keep their title and pickup location and work without photos.

Apply [the catalog metadata migration](supabase/catalog-metadata.sql) after the marketplace migration to save departments and equipment categories. Existing listings can omit both fields. Then apply [the member profile migration](supabase/member-profiles.sql) for profile editing, private contacts, and avatar storage.

To enable self-service signup, apply [the account signup migration](supabase/account-signup.sql) to the project. In Supabase Auth, enable email signup and turn off **Confirm email** for immediate access. In Expo Go, tap **Create an account** and select **Borrow equipment** or **Lend equipment**. Enter an email and password. Lenders also enter the name shown on their listings. Staff access is assigned separately.

1. Sign in as a borrower. Open a photo listing from Home, or tap the search field on Home and switch between grid and list.
2. Tap **Request to borrow**, choose a future return date and time, and send the request. Open **My activity** to see the pending loan.
3. As the listing’s lender, open the lending desk. Approve with a location, pickup appointment, and optional directions, or decline. Refresh the borrower’s records to read the decision.
4. At pickup, the lender or authorized staff records collection. The borrower reports the return. The lender or authorized staff confirms receipt.
5. Lenders can add and edit equipment with a title, description, department, category, pickup location, and up to four photos. The first photo appears in the catalog and inventory. Members can edit their profile from **Account**. Contact email and phone are private.

**Checks.** `npm run typecheck`, `npm test` (the loan rules, pickup schedule, loan stages and colour contrast in both palettes) and `npm run check:links` (every relative link in the documents) run in CI on every push and pull request, followed by an iOS, Android and web bundle export.

**Artwork.** The category drawings, app icon, logo and README art are drawn by `design/artwork.mjs` in the app's palette and type: `cd design && npm install && npm run build`.

[Product requirements](PRD.md) · [Project instructions](AGENTS.md) · [Build progress](PROGRESS.md) · [Changelog](CHANGELOG.md)

## Project structure

```text
Handoff/
├── App.tsx, index.ts      Expo entry point, screen routing, and the signed-in session
├── src/                   Screens, shared controls, design tokens, loan rules, and the records hook
├── lib/                   Supabase client and the fictional sample records
├── supabase/              Database schema, migrations, and demo seed SQL
├── assets/                Category drawings, app icon, README art, and screenshots
├── design/                Script that draws the artwork in assets/
├── tests/                 Tests for the loan rules, pickup schedule, loan stages, and colour contrast
├── scripts/               Markdown link checker
├── docs/                  Course materials, indexed in docs/README.md
│   ├── research/          Stakeholder map, interview script, P1–P7 notes, synthesis, comparison
│   ├── design/            Ideation, storyboards, MVP, wireframes, platform decision, system diagram
│   ├── testing/           Walkthrough and participant notes, screenshots, phone recordings
│   ├── process/           Code trace, prompting log, Class 14 closeout, submission review
│   └── presentation/      Final slides
├── PRD.md                 Product requirements and milestones
├── PROGRESS.md            Build and verification log
├── DATABASE-SCHEMA.md     Table definitions and restart check
├── reflection.md          Final project reflection
├── AGENTS.md              Project guidance
└── CHANGELOG.md, LICENSE
```

## Project documents

Every course deliverable, in class order, is listed in [docs/README.md](docs/README.md).

| Area | Materials |
| --- | --- |
| Research preparation | [Stakeholder map](docs/research/stakeholder_map.png), [interview script](docs/research/interview_script.md) |
| Synthesis | [Affinity wall](docs/research/synthesis/affinity-wall.png), [journey map](docs/research/synthesis/journey-map.png), [synthesis and HMW](docs/research/synthesis/synthesis.md) |
| Comparison | [Discord, Cheqroom, and Snipe-IT](docs/research/comparison/comparative-analysis.md), [existing-product diagram](docs/research/comparison/existing-product-system-diagram.png) |
| Ideation | [Eight-idea sheet](docs/design/crazy-8s.png), [concept selection](docs/design/ideation.md) |
| Design | [Storyboard](docs/design/storyboard.png), [feedback and revisions](docs/design/storyboard-feedback.md), [MVP](docs/design/mvp.md) |
| Platform and architecture | [Platform decision](docs/design/platform-decision.md), [system diagram](docs/design/system-diagram.png) |
| Class 11 | [Wireframes](docs/design/wireframes.jpg), [design notes](docs/testing/wireframe-notes.md), [walkthrough task](docs/testing/prototype-test.md) |
| Class 12 | [Code trace](docs/process/code-trace.md), [Expo Go walkthrough](docs/testing/Handoff_Class12_Expo_Go_Walkthrough.mp4), [build and verification](PROGRESS.md#december-7-2026--class-12) |
| Class 14 | [Participant notes](docs/testing/participant-notes.md), [closeout](docs/process/class-14-closeout.md), [final device check](docs/testing/final-device-check/README.md) |
| Final | [Slides (PDF)](docs/presentation/Handoff.pdf), [reflection](reflection.md), [submission review](docs/process/submission-review.md) |
| Process | [Prompting log](docs/process/prompting-log.md) |

## Licence

The code is released under the [MIT licence](LICENSE). The research notes, test notes and recordings are included as the record of the course project; participants are identified only by code.
