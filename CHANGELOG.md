# Changelog

Each release's notes. A release raises `version` in `package.json` and `app.json`.

## 1.2.0 · December 2026

A redesign of the whole app around the handoff itself.

- **The handoff pass.** Each loan opens as a pass: a reference number, the item, who it is from and to with a marker for whoever holds the item (midway, marked for check-in, once a return is reported), its status, the loan progress line and the pickup details on a perforated stub. The five stages are nodes on one line; the current stage is the one crimson node, a point of light travels to it while the loan is live, and when a loan steps forward (an approval, a collection) the line grows to the new node and the node lands with a ring. My activity, the lending desk and home show the same line in miniature.
- **A design system.** `src/tokens.ts` holds every colour, type size, spacing step, radius, stroke and motion timing. A navy ground with a teal glow, cream ink, teal lines and one crimson accent. Space Grotesk for headings, Inter for reading and JetBrains Mono for labels and readouts, loaded with `expo-font`. Tests check the contrast of every text colour on every ground it is used on.
- **Motion.** Screens and lists enter in sequence, buttons and cards respond to a press, the tab indicator slides, and loading shows placeholders and a scanning line instead of a spinner. Haptics mark sending, approving and each loan step on a phone. With reduce motion turned on, everything renders still and complete.
- **Every screen redrawn**: sign-in with a live map of an item going out to a borrower and back, borrower home with counts and the next handoff, the catalog with a grid and list switch, the item page, the request draft, My activity, the lending desk with counts of requests, pickups, loans out and returns, the review form, the listing editor and the account screens. Text fields, buttons and options show a focus ring and a clear error state.
- **New artwork.** One monoline icon set drawn in code, line drawings for each equipment category, and a new mark: two rings for a lender and a borrower with the item going out on one arc and coming back on the other. `design/artwork.mjs` redraws the app icon, logo, README banner and social preview to match.

## 1.1.0 · December 2026

After the class presentation.

- Listings without a photo show a drawing for their category in the catalog, on the item page, on the lending desk and in My activity. New app icon, favicon and welcome-screen mark. All of it is drawn by `design/artwork.mjs` in the app's palette.
- Loan details lead with the item and a highlighted pickup panel: where, when, directions and the proposed return. The status line is written for whoever is reading it.
- Fixed a loan note being sent again with the next step, class demo photos being dropped when a listing was saved, and the class demo search skipping pickup location and category. The browser date field uses the app's font.
- The class demo opens with six fictional listings across four lenders and the three fictional Class 12 loans.
- Tests for the loan rules and pickup schedule, a Markdown link checker, and CI that type-checks, tests, checks links and bundles the app for iOS, Android and the web.
- Repository reorganised: loose course documents grouped under `docs/design`, `docs/process` and `docs/testing`, with an index in `docs/README.md`. README rewritten with a banner, feature list and screens.

## 1.0.0 · December 15, 2026

The version presented in class.

- Borrower and lender signup, sign-in and an Account tab with profile photo, affiliation, bio and private contact details.
- A searchable catalog with grid and list views, category, department and availability filters, and listings with up to four photos.
- Requests with a proposed return time; approval with a pickup location, appointment and directions, or a decline with a note; collection, a "still using" update, a reported return and confirmed receipt, each recorded separately.
- Supabase Auth, Postgres with row-level security and loan rules enforced on the server, and private Storage for listing photos and avatars.
- A development-only class demo with fictional records that needs no Supabase project.
