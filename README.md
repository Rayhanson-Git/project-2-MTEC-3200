# Handoff

Request campus equipment, coordinate pickup, and keep loan status clear.

**MTEC3200 Project 2 · Solo project by Harvey Rayhanson Chowdhury**

**Platform:** Expo / React Native, with Supabase for shared storage and authentication.  
**Final presentation:** December 15, 2026.

**Expo Go and video**

[Open the app on the demo Wi-Fi](exp://192.168.0.204:8081) · [Run on another network](#run-locally) · [Class 12 phone walkthrough](docs/testing/Handoff_Class12_Expo_Go_Walkthrough.mp4) · [Final iPhone pickup and reload check](docs/testing/final-device-check/reload-verification.mp4)

**Project materials**

[Final slides (PDF)](docs/presentation/Handoff.pdf) · [Reflection](reflection.md) · [Participant notes](docs/prototype-test.md) · [System diagram](docs/system-diagram.png) · [Submission checklist](docs/design/submission-review.md)

Handoff is the selected product name. Earlier research and sketches use **Campus Equipment Lending**, and the first design commit used the working title **CampusLend**.

## Repository structure

```text
Handoff/
├── App.tsx, index.ts       Expo entry point, screen routing, and shared state
├── src/                   Screens, shared controls, and loan transitions
├── lib/                   Supabase connection and fictional reference records
├── assets/                App illustrations
├── supabase/              Database setup and demo seed SQL
├── docs/
│   ├── research/          Stakeholder map and interview script
│   │   ├── interviews/   Interview notes for P1–P7
│   │   ├── synthesis/    Affinity wall, journey map, and research synthesis
│   │   └── comparison/   Product comparison and existing system diagram
│   ├── design/            Early concepts, platform decision, and diagram source
│   ├── testing/           Prototype feedback, screenshots, and Expo Go recording
│   ├── presentation/      Final demo slides
│   ├── process/           Prompting log
│   ├── storyboard.png, storyboard-feedback.md
│   ├── mvp.md, system-diagram.png
│   └── wireframes.jpg, code-trace.md
├── README.md              Project overview and course materials
├── app.json, package.json, tsconfig.json
├── DATABASE-SCHEMA.md     Table definitions and restart check
├── reflection.md          Final project reflection
├── PRD.md                 Product requirements and milestones
├── PROGRESS.md            Build and verification log
└── AGENTS.md              Project guidance
```

Use [Project documents](#project-documents) for direct links to the course materials.

## Run locally

Use Node.js 22.13 or newer. Run `npm install`. Put your Supabase project URL and publishable key in `.env.local` at the repository root, then run `npm start` and open the project in the matching version of Expo Go. The Expo variables are `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Keep database credentials and demo passwords out of the repository. Use `npm run typecheck` to check the source.

For a phone on another network, start Expo with `npm start -- --tunnel` and use the Expo Go URL or QR code shown in the terminal. The Expo Go links require a running development server. For the browser version on the Mac, run `npm start -- --web` with the same Supabase configuration. The browser uses the same account and loan records as Expo Go.

For a new project, apply [the schema](supabase/schema.sql) once in the Supabase SQL Editor. Create four fictional demo users in Supabase Authentication, replace the four demo Auth UUIDs in [the seed script](supabase/seed.sql), then run it once. The [database schema](DATABASE-SCHEMA.md) describes the roles, stored records, and restart check.

Apply [the marketplace migration](supabase/marketplace-listings.sql) after the base schema. It adds listing descriptions, condition, and private photo storage. Existing listings keep their title and pickup location and work without photos.

Apply [the catalog metadata migration](supabase/catalog-metadata.sql) after the marketplace migration to save departments and equipment categories. Existing listings can omit both fields. Then apply [the member profile migration](supabase/member-profiles.sql) for profile editing, private contacts, and avatar storage.

To enable self-service signup, apply [the account signup migration](supabase/account-signup.sql) to the project. In Supabase Auth, enable email signup and turn off **Confirm email** for immediate access. In Expo Go, tap **Create an account** and select **Borrow equipment** or **Lend equipment**. Enter an email and password. Lenders also enter the name shown on their listings. Staff access is assigned separately.

1. Sign in as a borrower. Open a photo listing from Home, or use **Search campus equipment** and switch between grid and list.
2. Tap **Request to borrow**, choose a future return date and time, and send the request. Open **My activity** to see the pending loan.
3. As the listing’s lender, open the lending desk. Approve with a location, pickup appointment, and optional directions, or decline. Refresh the borrower’s records to read the decision.
4. At pickup, the lender or authorized staff records collection. The borrower reports the return. The lender or authorized staff confirms receipt.
5. Lenders can add and edit equipment with a title, description, department, category, pickup location, and up to four photos. The first photo appears in the catalog and inventory. Members can edit their profile from **Account**. Contact email and phone are private.

[Product requirements](PRD.md) · [Project instructions](AGENTS.md) · [Build progress](PROGRESS.md)

## The problem

Students and campus equipment lenders sometimes have difficulty coordinating access and establishing who currently holds an item because requests and loan information depend on individual availability, memory, and scattered records. This can lead to searching, waiting, or additional follow-up, even when equipment is eventually returned.

Successful informal loans are part of the evidence. The aim is to make coordination clearer while preserving the trust and flexible arrangements that already work.

**How might we help students and campus equipment lenders coordinate access and understand current loan status while preserving the ease and flexibility of informal borrowing?**

[Research synthesis](docs/research/synthesis/synthesis.md)

## What we are designing

Handoff is a native app where students request equipment and campus lenders coordinate loans. Its core function is to keep requests, current loan status, and return updates visible to the people involved while allowing flexible borrowing arrangements.

| Person | Actions |
| --- | --- |
| Borrower | Find offered equipment, request it, read pickup instructions, and report a return |
| Lender | Add equipment and availability, approve or reject requests, add notes, and confirm returns |
| Authorized staff | Check an approval, record a physical handover, and confirm receipt when authorized by the lender |

Lenders enter their own equipment. Supabase holds the shared records so updates can reach the people involved across devices.

## Borrowing workflow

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

The MVP covers equipment listings, requests, decisions, short notes, collection records, return reporting, and shared loan status. [Full MVP scope](docs/mvp.md)

## Storyboard

The first panel begins with P5's camera-access difficulty. The later panels show a proposed experience, rather than an event that happened or a tested app.

![Handoff revised equipment-lending storyboard](docs/storyboard.png)

Feedback from P5 and P4 led to clearer pickup arrangements, staff-assisted handover, and short pickup and return notes. P5's note-section suggestion followed a question from the interviewer.

[Initial storyboard](docs/design/storyboard-initial.png) · [Feedback and documented changes](docs/storyboard-feedback.md)

## Shared storage

![Handoff system diagram](docs/system-diagram.png)

The Expo app submits signed-in actions to Supabase. Database policies limit who can read each loan, and the database checks roles and allowed status changes before saving. Listing fields and ordered photo paths live in Postgres. The JPEG files live in a private Supabase Storage bucket. The app reads those photos using the signed-in account’s permissions.

[System diagram source](docs/design/system-diagram.mmd) · [Platform decision](docs/design/platform-decision.md)

This diagram shows the running app. The [Snipe-IT analysis](docs/research/comparison/comparative-analysis.md) is a separate study of an existing product.

## Research foundation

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

## Project documents

| Area | Materials |
| --- | --- |
| Research preparation | [Stakeholder map](docs/research/stakeholder_map.png), [interview script](docs/research/interview_script.md) |
| Synthesis | [Affinity wall](docs/research/synthesis/affinity-wall.png), [journey map](docs/research/synthesis/journey-map.png), [synthesis and HMW](docs/research/synthesis/synthesis.md) |
| Comparison | [Discord, Cheqroom, and Snipe-IT](docs/research/comparison/comparative-analysis.md), [existing-product diagram](docs/research/comparison/existing-product-system-diagram.png) |
| Ideation | [Eight-idea sheet](docs/design/crazy-8s.png), [concept selection](docs/design/ideation.md) |
| Design | [Storyboard](docs/storyboard.png), [feedback and revisions](docs/storyboard-feedback.md), [MVP](docs/mvp.md) |
| Platform and architecture | [Platform decision](docs/design/platform-decision.md), [system diagram](docs/system-diagram.png) |
| Class 11 | [Wireframes](docs/wireframes.jpg), [design notes](docs/testing/wireframe-notes.md), [walkthrough task](docs/testing/prototype-test.md) |
| Class 12 | [Code trace](docs/code-trace.md), [Expo Go walkthrough](docs/testing/Handoff_Class12_Expo_Go_Walkthrough.mp4), [build and verification](PROGRESS.md#december-7-2026--class-12) |
| Process | [Prompting log](docs/process/prompting-log.md) |
