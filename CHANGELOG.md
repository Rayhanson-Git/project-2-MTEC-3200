# Changelog

Each release's notes. A release raises `version` in `package.json` and `app.json`.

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
