# Handoff · submission review
December 9, 2026 • solo project

## Presentation status

Ready for the in-class live demo. The remaining submission evidence is a continuous participant-run recording and an Expo link that works outside the demo Wi-Fi.

## Course evidence

Professor Dora lists requirements as numbered instructions. The statuses below describe repository evidence. The Class 15 defense is scheduled for December 15. The project is due at the start of final class and the reflection by the end of exam day.

| Class | Evidence found | Status |
|---|---|---|
| 8 · Identify participants | Stakeholder map, interview script, dated P1–P7 notes and solo project README. P1–P3 shared one discussion. | Completed |
| 9 · Synthesize | Affinity wall, journey map, synthesis, HMW, comparable-product table and existing-system diagram. P2, P5, P6 and P7 support the problem from different perspectives. | Completed |
| 10 · Select a concept | Crazy 8s, selection notes, original and revised storyboard, P4/P5 feedback, MVP and architecture. | Completed |
| 11 · Test wireframes | Revised wireframe, classmate walkthrough, context files and Expo home screenshot. The classmate needed to scan before identifying the next tap. | Completed |
| 12 · Build the interface | Eight-screen Expo Go walkthrough, code trace and initial build history. Recording duration is 1:12. | Completed |
| 13 · Persist data | Supabase schema, Auth, roles, real listing and loan reads/writes, persisted return verification. Re-login/reload was checked through the client. A fresh borrower sign-in on iPhone retrieved the approved pickup appointment. The iPhone retrieved the saved appointment after an Expo Go app reload. | In progress |
| 14 · Test and fix | Two working-app testers reported account-control issues. Notes, implemented fixes, diagram and final slides are present. The GitHub issue search returned one issue, the closed signup bug. The hosted loan verification is logged. | Device reload verified. Full participant-run recording pending. |
| 15 · Demo and defense | Presentation includes a participant experience, design decision, live demo sequence and architecture. Reflection and code trace are present. | Prepared for in-person delivery |

## Rubric cross-check

| Category | Points | Evidence and remaining exposure |
|---|---:|---|
| Research | 20 | Seven participants, two storyboard reviewers and two working-app reviewers. Shared test observations are paraphrases. A separate second session date and individual full-flow outcomes were not recorded. |
| Problem definition | 10 | Synthesis cites four participants and explains why flexible informal lending often worked. The problem and HMW avoid prescribing an app. |
| Design | 15 | Storyboard revisions and paper-test notes show what changed. Account and catalog revisions connect later feedback to specific controls. |
| Technical build | 25 | Stored loan transitions, empty/error states and native exports are documented. Verify the final full flow on a real phone with someone outside the project, including retrieval after restart. Provide a reachable Expo URL and current recording for the reviewer. |
| Technical understanding | 15 | System diagram and code trace describe a request through the native client, Auth, database and storage. Individual defense happens in person. |
| Process | 10 | Prompting log, progress log and dated commits exist. The historical branch has gaps between November 11 and November 30 and between November 30 and December 7. |
| Presentation and reflection | 5 | Slides start from campus experience, explain a design decision and cue a live demo. Reflection explains the original assumption, changes and follow-up test. |

## What changed and why

- Research progressed from seven campus participants to a problem about access and responsibility. P5’s second trip for a camera informed advance requests. P2’s account of officers losing track informed a visible loan history.
- Storyboard feedback added pickup arrangements, staff handover and short notes. The paper walkthrough gave the main borrower action greater prominence.
- The Expo build moved from sample screens to authenticated shared records. Borrowers, lenders and assigned staff see different actions. Collecting an item and confirming its return remain separate physical checks.
- The signup action became a full-width button. Account now holds sign-out, photo, display name, affiliation, bio and private contact details. The listing displays its lender.
- Lenders can add a title, description, pickup point, category, department and four ordered photos. Cover thumbnails appear on catalog and inventory rows. Borrowers can search stored listings, filter and switch between grid and list. The condition selector was removed.
- Borrowers propose a return using the phone’s date and time controls. Lenders approve with a pickup time, location and directions, or decline. The borrower can retrieve the decision.
- The final review replaced decorative artwork on signed-in borrower Home with two available listings that open directly. The approved status now points to the pickup time and place. Back returns to the originating screen. The signed-out welcome retains the original illustration. A conflicting profile edit reloads the latest record for review.
- The final review restored 26 missing tracked files, aligned the README and code trace with the current screens, updated the diagram and added the usability findings and live demo sequence to the deck. A static landing page links the slides, earlier video and diagram.

## Research check

City Tech’s Multimedia Resources Center lends laptops for seven days and some other equipment for two hours. Its laptop policy includes staff inspection at return. This supports showing a specific proposed return and keeping receipt confirmation distinct. Handoff models club and department arrangements. The library has its own eligibility, timing and reservation rules.

[City Tech media loans](https://library.citytech.cuny.edu/services/multimedia/index.html) · [Laptop loan policy](https://library.citytech.cuny.edu/about/policies/laptop.html) · [Project 2 brief](https://profdora.notion.site/Project-2-406da96d871f80b5aaa6fc62303776e2) · [Class 14 instructions](https://profdora.notion.site/Class-14-Test-and-fix-414da96d871f804dbb49fd6fcc2f4073)

## Verification on December 9

TypeScript and iOS and Android Expo exports passed. A local state-transition test exercised Home and catalog back navigation, past return rejection, approval and decline, invalid pickup timing, collection, reported return and staff receipt. The README, presentation, diagram and handoff page passed a relative-link check. The Class 12 recording was readable. These checks do not establish a new participant outcome.

The [final device and data check](../testing/final-device-check/README.md) includes Mac captures of the current native screens and the verified pickup approval after signing back in on the iPhone.

The physical iPhone also passed an Expo Go reload and reauthentication check. [Edited device clip](../testing/final-device-check/reload-verification.mp4).
