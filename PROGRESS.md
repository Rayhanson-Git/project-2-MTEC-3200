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

- Chose an on-device Expo Go prototype. The borrower, lender, and staff screens use a single saved collection on the phone.
- Added AsyncStorage loading and saving for equipment and loan actions. The first launch saves fictional records, and later launches open the device's saved records.
- Updated the database schema to describe the stored records and the Expo Go restart check. Device restart verification is pending.
