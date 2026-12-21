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
- Added the [Send request code trace](docs/process/code-trace.md). The [Expo Go walkthrough](docs/testing/Handoff_Class12_Expo_Go_Walkthrough.mp4) shows all eight screens and the camera loan from request through return confirmation.

## December 8, 2026 — Class 13

- Deployed five tables, access policies, and loan actions to Supabase. Created four fictional Auth accounts and seeded three equipment listings, three loans, and their notes.
- Connected the Expo screens to Supabase Auth and the Data API. The same request can be opened by the borrower and the assigned lender.
- TypeScript and both native bundle exports passed. A live API check using the Expo client module saved a camera request, then signed in again after a browser reload to retrieve it. The assigned lender could access it, an unrelated lender was denied, and the confirmed return persisted.
- The physical Expo Go restart walkthrough is pending. iPhone Mirroring timed out while connecting.

## December 8, 2026 — Class 14 testing

- Added borrower account creation from the sign-in screen after the demo login blocked the phone test. The database migration assigns the borrower role during signup. Existing lender and staff accounts continue to use sign-in.
- TypeScript checks and iOS and Android bundle exports passed. Live signup and the Class 13 persistence check on the phone still need verification.
- The signup form now asks for email and password. New accounts get a default Borrower display name. TypeScript and the iOS bundle passed.
- Turned off Confirm email in the hosted Handoff project and verified after a dashboard reload that email confirmation was off and new signups were still enabled. Live signup and the phone restart check are pending.

### Class 14 final revision

- Harvey reported that participants found the working app functional and wanted a less bland interface. The shared feedback and resulting changes are in `docs/testing/participant-notes.md`.
- Added self-service borrower and lender signup. Lenders enter the name shown on their listings. Applied the hosted signup migration and verified role creation, listing ownership, and request through confirmed return with a temporary database test that rolled back all fixtures.
- Updated primary and secondary buttons, account-role controls, status labels, empty states, and the camera handoff artwork. Shortened two placeholders after checking the layout at phone sizes.
- TypeScript and the iOS and Android builds passed. Browser previews using the React Native screen components measured seven screens at 320 and 390 px without horizontal overflow. A phone run of the revised UI remains to be recorded.
- Updated the system diagram and data-flow trace. Prepared and verified six final slides in the browser. The Class 14 closeout lists the remaining participant documentation and demo recording.

### Dark checkout desk redesign

- Harvey chose dark evergreen surfaces and amber equipment tags after seeing that the first pass retained too much of the original layout. The artwork is now a 4:5 portrait and the app displays the full image.
- Redesigned sign-in, account selection, the home dashboards, equipment and lender lists, request forms, and the loan progress view. Added a role-specific bottom navigation bar to the main screens. Signup and server-side loan rules remain the same.
- TypeScript and both native exports passed. Browser previews of the screen components found no horizontal overflow at 320 and 390 px with default and larger text. A recording of the revised native app is still pending.

### iPhone layout correction and motion

- Harvey’s Expo Go screenshots showed the portrait image extending past the viewport. Replaced the flexible image sizing with a bounded frame and an absolutely positioned image at matching numeric dimensions. The artwork is decorative and is skipped on very narrow screens and at larger text sizes.
- Reworked the sign-in header and account form, moved the operational summary and main action to the top of the borrower and lender home screens, and added pressed-state animation, screen transitions, an animated tab indicator, and loan-state feedback. Animations respect the system Reduce Motion setting.
- TypeScript, both native exports, the loan flow smoke check, and an isolated React Native Yoga layout check passed. The Yoga check covered 24 width, text-size, and inset combinations. Browser previews exercised signup validation and narrow-screen layouts. Visual verification on the physical iPhone and the revised Expo Go recording are pending.

### Marketplace listings after professor feedback

- Added lender listing titles, descriptions, condition, and up to four photos with a cover choice. The lender name comes from the signed-in account. Borrowers can search, filter by availability, view the photo gallery and pickup details, and submit a loan request.
- Applied the hosted marketplace migration, including private Storage and revision checks for edits. Existing listings keep their existing content.
- Hosted SQL checks verified listing metadata, revision changes, photo attachment rules and access by role. The live Storage check uploaded a synthetic JPEG, read it back byte for byte, confirmed an unrelated borrower could neither upload nor open the unattached photo, and removed the test file.
- Verified TypeScript and both native bundle exports. The Expo Go system picker still needs a physical-phone walkthrough.

### Project 2 final materials

- Documented the two working-app reviews separately. The notes identify which feedback was shared and which came from the instructor. Exact test dates and individual task outcomes were not recorded.
- Updated the system diagram and six-slide deck for the marketplace build. The slides use P2's documented interview quote. Added the reflection and placed the platform decision in the design directory.
- Opened the current build’s sign-in screen on a physical iPhone using Expo Go and iPhone Mirroring. The Mac screen recorder did not produce a new video. The full recording and native photo picker check remain pending.

### Final verification

- Ran the current build in Expo Go on a physical iPhone. Verified borrower and lender signup, the equipment catalog, the lender listing fields, and selecting an image through the native picker. The selected image appeared as the draft cover.
- Verified the hosted flow separately using fictional borrower, lender, and staff accounts. Published a listing with a test JPEG, read it back as a borrower, and completed request, approval, pickup, return report, and receipt confirmation. A fresh borrower session retrieved the returned loan and its notes. The fixture listing was marked unavailable and its uploaded image was removed.
- Re-ran TypeScript and exported the iOS and Android bundles successfully. A new phone recording and a shareable Expo tunnel link remain open. The Mac recorder did not save a file, and the Expo tunnel hostname failed to resolve from this Mac session.

### December 8, 2026 · Account navigation and catalog redesign

- Recorded the shared working-app observations from the returning participant group under P5 and P7. The December 8 review date is documented and a separate date for P7 remains unconfirmed.
- Moved account creation above the sign-in fields and moved sign-out to an Account tab available to borrowers, lenders, and staff.
- Rebuilt the borrower home, catalog, item details, and lender form around a campus media-lab reference image, navy and teal surfaces, and clearer listing information. The catalog shows the signed-in lender's listing name, department when supplied, pickup location, and availability. Search and filters carry over when returning from a listing.
- Added a local database migration for optional department and category fields. Existing listings still load, and edits without the new metadata can use the existing server schema. The hosted database migration was applied December 9.
- Verified TypeScript and iOS and Android Expo exports. Local checks with fixture responses covered metadata mapping, publishing, clearing metadata, saving legacy listings, revision checks, and returning with catalog filters intact. A Yoga check exercised the photo frame and tab layout at 24 width, type scale, and inset combinations. The revised screens have not been visually checked on a physical phone.

### December 9, 2026 · Catalog views and scheduled handoffs

- Applied and verified the hosted category and department migration.
- Added lender cover thumbnails, database search, and a Grid/List switch. Removed the condition field from the listing form and item detail.
- Borrowers choose a proposed return date and time. Lenders can decline or approve with a pickup location, appointment, and optional directions. Pickup instructions are saved with the approval and shown in the loan record.

### December 9, 2026 · Member profiles and native scheduling

- Compared [eBay’s profile editor](https://www.ebay.com/help/selling/selling/ebay-profile-page?id=5184), [ShareGrid’s lender identity](https://support.sharegrid.com/en/articles/734030-contacting-owners-before-submitting-a-rental-request), and [Hygglo’s search-first home](https://www.hygglo.com/us/). Added profile photo and contact editing, made campus search easier to reach, and put the listing photo, availability, and pickup location first on catalog cards.
- Replaced the custom appointment controls with the [Expo Go-compatible native date picker](https://docs.expo.dev/versions/latest/sdk/date-time-picker/). iOS uses scrolling wheels, and Android uses system date and time dialogs.
- Applied the hosted profile migration. TypeScript and the iOS and Android exports passed. A rolled-back hosted test verified profile editing, stale revisions, lender identity in the catalog, and owner-only contact access. The new photo picker and date wheels still need an Expo Go phone walkthrough.

## December 9, 2026 — Submission review

Borrower Home now opens available equipment directly from a photo card. Back from a Home listing returns to Home. Approval points to the appointment details. Concurrent profile edits reload the newer version for review. TypeScript and fresh iOS and Android exports passed. Restored the missing tracked course files, updated the data-flow diagram, final deck and code trace, and added the static project landing page. See [the rubric review](docs/process/submission-review.md) for outstanding phone and delivery evidence.

## December 15, 2026 · Live class demo during the Auth outage

- Supabase edge logs recorded HTTP 526 for signup. Auth health and an existing demo account sign-in returned the same error from the Mac.
- Added a development-only class demo selected by `EXPO_PUBLIC_HANDOFF_CLASS_DEMO=1`. It uses fictional equipment, shares in-memory requests between borrower and lender views, and resets when the app reloads. The usual build keeps using Supabase.
- Added an Expo web target and a browser date/time picker. Verified sending a camera request, changing to lender, approving with a pickup time and directions, then reopening the approved request as the borrower in one tab.
- Supabase Auth later recovered. A new fictional borrower signup and an existing borrower login both returned sessions, and the signed-in profile read succeeded.

- Fixed browser listing thumbnails by fetching private photos with the signed-in session before displaying them. Verified both live listing thumbnails rendered after browser sign-in.

## December 16, 2026 · Final repository closeout

- Recorded the December 15 class presentation. Replaced the earlier deck with the six-slide final PDF, moved the reflection to the repository root, and put the Expo Go and phone recordings at the top of the README.

## December 20, 2026 · Pickup details, listing drawings and demo records

- Listings without a photo now show a drawing for their category (camera, audio, lighting, computing, accessories, other) instead of a plain icon, in the catalog, on the item page, on the lending desk and beside each request. The drawings, the new app icon and the welcome-screen mark are generated by `design/artwork.mjs` in the app's own colours.
- Loan details now open with the item's picture and put the pickup in one highlighted panel: where, when, the lender's directions and the proposed return. The status line is written for whoever is reading it, so the lending desk no longer sees the borrower's "check your pickup" wording.
- The welcome screen says in one sentence what Handoff is for.
- Fixed a note written for one loan step being kept in the field and sent again with the next step. Fixed photos added in the class demo disappearing after saving a listing. The class demo search now reads the same fields as the hosted catalog search (pickup location and category included). The browser date field now uses the app's font. The loan note and actions are locked while a step saves, and declined requests show the proposed return.
- The class demo opens with six fictional listings across four lenders and the three fictional Class 12 loans, so Home, My activity and the lending desk show an approved pickup, a returned loan and a decline before the walkthrough starts.
- TypeScript and the iOS, Android and web exports passed. The changed screens were checked in the browser build with the class demo at 390 and 320 px. They have not been checked on a physical phone.

## December 20, 2026 · Repository reorganisation

- Grouped the loose course documents: the MVP, storyboard, storyboard feedback, wireframes and system diagram moved to `docs/design/`; the code trace, Class 14 closeout and submission review to `docs/process/`; the Class 14 participant notes to `docs/testing/participant-notes.md`. Added `docs/README.md`, which lists every deliverable in class order. Every relative link was updated and is now checked automatically.
- Rewrote the README around the problem, the research and the finished app, with a banner, feature list and four screens, while keeping the demo links, run instructions, research table and document index.
- Added tests for the loan rules, the pickup schedule and the class demo records, a Markdown link checker, CI that runs them and bundles the app for iOS, Android and the web, a changelog and an MIT licence.
- TypeScript, the 20 tests, the link check and the three exports passed locally.

## December 20, 2026 · Redesign (1.2.0)

- Redesigned the app around a handoff pass and a five-stage handoff line, with a tokens module for colour, type, spacing, shape and motion, three open-licensed font families loaded with `expo-font`, a monoline icon set drawn with `react-native-svg`, and haptics through `expo-haptics`. No change to the Supabase schema, the SQL files or the records the app reads and writes.
- Redrew the category drawings, mark, app icon, logo, README banner and social preview with `design/artwork.mjs`, and replaced the README screenshots with captures of the new class demo build.
- Checks: `npm run typecheck`, `npm test` (74 tests, including new ones for the loan stages and colour contrast), the link check, and the iOS, Android and web bundle export passed. Every screen was captured in the web build at phone size, in class demo mode and against a stubbed sign-in service for the sign-in, account and profile screens with their loading and error states. Short recordings confirmed the approval and collection animations, and with reduced motion emulated each checked screen stayed identical from one second to the next.
- Not yet checked on a phone in Expo Go: font loading, haptics and the native date and time picker in the new style.

## December 21, 2026 · Friendlier redesign (1.3.0)

- Harvey asked for a friendlier design with its own colours instead of the portfolio look of 1.2.0, while keeping how the app works. Researched status trackers (NN/g), order and pickup tracking screens, sharing and library-of-things apps, Apple's guidance on colour, dark mode, accessibility and motion, Material 3 colour roles and shape, and Okabe and Ito's colour-blind-safe colours. The notes shaped the choices below.
- Rebuilt every screen on a light-first theme with a matching dark mode that follows the phone (`useColorScheme`, `userInterfaceStyle: automatic`, `expo-system-ui`). New palette, Nunito and Figtree fonts, pill controls, soft cards, a new handoff pass with a status headline, pickup card and vertical stepper, confetti on approval and confirmed return, and new artwork from `design/artwork.mjs`. No change to the Supabase schema, the SQL, `lib/`, the loan rules or the records the app reads and writes.
- Checks: `npm run typecheck`, `npm test` (161 tests, including contrast checks for both palettes and the new pass headlines), the link check, and the iOS, Android and web export passed. Every screen was captured in the web build at 390 x 844 in light and dark, in class demo mode and against a stubbed sign-in service for the sign-in and account screens. Recordings confirmed the approval celebration, the stepper and the parcel moving on collection; with reduced motion emulated, the welcome, pass, catalog and just-approved screens stayed identical from one second to the next. The web console showed no new errors.
- Also checked: every loan state on the pass in both appearances, the staff and lender views against the stubbed service, keyboard focus, empty and filtered catalog states, and 320 px layouts without horizontal overflow.
- Not yet checked on a phone in Expo Go: the fonts, dark mode switching, haptics, the soft shadows (drawn with `boxShadow`; older Android versions may show none) and the native date and time picker in the new style.

