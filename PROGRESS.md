# Handoff Build Progress

## December 7, 2026 — Class 11

- Mapped the borrower, lender, and staff flow to eight rough wireframes using the storyboard and MVP.
- Built the Expo home screen.
- Reviewed the original assignment, the 19 Miro slides, and both instructor templates. Updated the context files to match the class materials and prepared the walkthrough in `docs/testing/prototype-test.md`.

### Classmate walkthrough revision

- Recorded one classmate's walkthrough from the first equipment choice through viewing the request.
- Revised the wireframes to give each borrower step a clear main action and made the submitted and waiting states visible on the activity screen.
- Matched the home scaffold's labels to the revised wireframe. Verified the home screen on an iPhone in Expo Go and saved the screenshot in `docs/testing/expo-go-home.png`. The screenshot shows the Borrower selection after tapping **Borrow equipment**. TypeScript checks passed locally.

## December 7, 2026 — Class 12

- Reviewed the Class 12 assignment and Miro slides, then updated the PRD, AGENTS, and README for the sample-data sprint.
- Built the eight revised wireframe screens. The camera request can move through lender approval, physical collection, the borrower’s return report, and staff receipt. Lenders can add or edit listings from the lending desk.
- Verified all eight screens on an iPhone running Expo Go, including the sample camera flow and saving an equipment listing. TypeScript checks and iOS and Android bundle exports passed. Local checks also covered duplicate requests, declines, wrong-role actions, listing validation, and toggling availability.
- Added the [Send request code trace](docs/code-trace.md). The [Expo Go walkthrough](docs/testing/Handoff_Class12_Expo_Go_Walkthrough.mp4) shows all eight screens and the camera loan from request through return confirmation.

## December 8, 2026 — Class 13

- Deployed five tables, access policies, and loan actions to Supabase. Created four fictional Auth accounts and seeded three equipment listings, three loans, and their notes.
- Connected the Expo screens to Supabase Auth and the Data API. The same request can be opened by the borrower and the assigned lender.
- TypeScript and both native bundle exports passed. A live API check using the Expo client module saved a camera request, then signed in again after a browser reload to retrieve it. The assigned lender could access it, an unrelated lender was denied, and the confirmed return persisted.
- The physical Expo Go restart walkthrough is pending. iPhone Mirroring timed out while connecting.

## December 8, 2026 — Class 14 testing

- Added borrower account creation from the sign-in screen after the demo login blocked the phone test. The database migration assigns the borrower role during signup. Existing lender and staff accounts continue to use sign-in.
- TypeScript checks and iOS and Android bundle exports passed. Live signup and the Class 13 persistence check on the phone still need verification.
