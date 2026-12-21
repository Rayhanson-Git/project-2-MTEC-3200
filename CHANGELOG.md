# Changelog

Each release's notes. A release raises `version` in `package.json` and `app.json`.

## 1.3.0 · December 2026

A friendlier look of Handoff's own, for the students and campus staff who use it. How the app works is unchanged: the same flows, approval and loan stages, motion and accessibility work as 1.2.0.

- **Light first, with dark mode.** The app opens on a warm white ground and follows the phone's light or dark setting (`userInterfaceStyle` is now `automatic`). `src/tokens.ts` holds two palettes with the same names, and `src/theme.tsx` picks one. There is no separate in-app switch, as Apple's guidelines advise.
- **Its own colours.** Persimmon for actions, sunflower yellow for good moments and the pickup card, and status colours taken from the Okabe-Ito colour-blind-safe set: amber for waiting, green for ready to pick up, blue for out on loan, plum for declined and a neutral for done. Every status also has its own icon and word. Tests check every text pairing in both palettes, most well above the 4.5:1 minimum.
- **Softer type and shapes.** Nunito for headings and numbers, Figtree for reading, both open-licensed and loaded with `expo-font`. Pill-shaped buttons and chips, cards with 24-point corners and soft shadows, tinted containers instead of hairlines, and no monospace or capitals.
- **A friendlier handoff pass.** Each loan opens with a plain headline for where it stands ("Ready to pick up", "Return on its way") and, once approved, the pickup time and place under it. A parcel travels between the lender and the borrower, a sunny pickup card holds where, when and directions, and a vertical stepper with round, ticked badges shows the five steps. Lists and home show the same steps as a five-part progress bar.
- **Motion.** Presses, the tab indicator, the stepper and lists move on gentle springs. An approval or a confirmed return sets off a small burst of confetti, the welcome drawing drifts, and loading shows three hopping dots. With reduce motion on, every screen renders still and complete.
- **New artwork.** A new mark: one hand passing a parcel to another. Sticker-style drawings for each equipment category that sit on light and dark tiles alike, a welcome illustration, and a new app icon, logo, README banner and social preview, all drawn by `design/artwork.mjs`.
- **Warmer words.** "What do you need today?", "You’re all caught up", "6 things to borrow", while the labels people act on stay plain.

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
