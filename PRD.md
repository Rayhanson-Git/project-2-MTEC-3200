# Handoff Product Requirements

## Summary

Handoff is a native app for borrowing campus equipment. Students can request equipment before visiting, and campus lenders and staff can coordinate pickup, track a loan, and confirm its return.

## Problem

Students and campus equipment lenders sometimes have difficulty coordinating access and establishing who currently holds an item because requests and loan information depend on individual availability, memory, and scattered records. This can lead to searching, waiting, or additional follow-up, even when equipment is eventually returned.

**How might we help students and campus equipment lenders coordinate access and understand current loan status while preserving the ease and flexibility of informal borrowing?**

## Research

Seven participants described borrowing or lending campus equipment. Six were outside my social circle. Three club participants joined one shared discussion. Their shared examples count once.

- P5 needed a camera for a class assignment and had to wait until the next day to reach the lender and receive it. P7 independently wanted a way to ask before visiting.
- P2 described officers being unaware of what others had lent. P6's club used Discord, which recorded some requests without recording who handed over or received equipment.
- P4 and P5 suggested another staff member could help with pickup. P5 also suggested a short note for pickup and return arrangements after I asked about notes.

What surprised me was that flexible loans often worked well. P3 returned a laptop without a fixed date, and P7 returned equipment within the period agreed with the lender. Handoff should give people visibility while leaving the timing to each lender and borrower.

[Research synthesis](docs/research/synthesis/synthesis.md) · [Journey map](docs/research/synthesis/journey-map.png) · [Comparative analysis](docs/research/comparison/comparative-analysis.md) · [Storyboard feedback](docs/design/storyboard-feedback.md)

## Users

| Role | Who they are | Goal | Context |
| --- | --- | --- | --- |
| Borrower | Student working on a class or club project | Request equipment and know where and when to pick it up or return it | Uses a phone before visiting the lab and again at pickup or return |
| Lender | Faculty advisor, club officer, or lab equipment manager | List equipment, review requests, and see what is out | Uses a phone while coordinating from a lab, office, or club |
| Authorized staff | Staff member designated by the lender | Verify the arrangement and record the physical handover or check the item back in | Uses a phone at the collection or return location |

## Platform

Expo and React Native, running on a phone in Expo Go. Borrowing involves advance requests, in-person handoffs, and follow-up while away from a desk. Expo can support the same flow across those settings. Supabase Auth and Postgres handle accounts and shared records. Supabase Storage holds listing photos. [Platform decision](docs/design/platform-decision.md)

## Account setup

Borrowers sign up with an email and password. Lenders also enter the name shown on their equipment listings. Lenders can manage their own equipment and requests. Staff access is assigned separately.

The sign-in screen puts account creation above the sign-in fields. In the Account tab, signed-in users can edit their name, photo, campus affiliation, bio, and private contact details. Lender listings show their profile identity to signed-in Handoff members.

## Core flow

1. A student selects a camera, chooses a proposed return date and time, and submits a request.
2. The lender approves with a pickup location, date, time, and optional directions, or declines with an optional decision note.
3. The borrower checks where to go. The lender or authorized staff records collection after handing over the camera.
4. The borrower reports having returned the camera and may add a location note.
5. The lender or authorized staff confirms physical receipt, which closes the loan.

## Screens

| Screen | Role | Purpose | Visible elements | Main action | Leads to |
| --- | --- | --- | --- | --- | --- |
| Home | All | Enter the phone prototype | Handoff, short purpose, role choices | Borrow equipment | Equipment or Lending desk |
| Equipment | Borrower | Find an item | Grid and list views, photos, lender, department, pickup location, database search, category and availability filters | View item | Item and request |
| Item and request | Borrower | Request the item | Item, lender, availability, return date and time | Send request | My activity |
| My activity | Borrower | Check decisions and active loans | Own equipment requests and current status | View request | Loan details |
| Review request | Lender | Make a decision | Requested item, proposed return, decision or pickup note | Decide request | Loan details |
| Loan details | Allowed roles | See status and the next eligible action | Current status, pickup or return instructions, notes | Take the next eligible action for the role and status | Updated loan details |
| Lending desk | Lender or staff | Find a pending request or open handoff | Requests and handoffs, lender's equipment list where allowed | Open a record | Review request or Loan details |
| Equipment listing | Lender | Publish equipment and manage availability | Title, description, up to four photos, department, category, pickup location, availability | Save equipment | Lending desk |
| Account | All signed-in roles | Manage profile and sign out | Photo, name, campus affiliation, bio, private contact details, and role | Edit profile | Profile editor or sign-in screen |

[Wireframes](docs/design/wireframes.jpg)

## Features

**MVP** includes lender-managed listings, advance requests, decisions, pickup notes, separate collection recording, loan status, an optional in-use update, return reports, and receipt confirmation. New requests include a proposed return date and time. Legacy requests still show their existing return arrangement. Shared records should be accessible only to the people involved.

**Marketplace revision** includes searchable listings with a lender name, database search, grid and list views, an availability filter, description, and up to four photos.

**Nice to have** includes QR scanning, advanced search, and push notifications.

**Out of scope** includes full chat, payments, penalties, smart lockers, campus-wide imports, and app store release.

## Data

| Record | Fields |
| --- | --- |
| Account and role | Account ID, borrower or lender role, and any lender-authorized staff access |
| Equipment | Title, lender, department, category, description, ordered photo paths, default pickup location, availability |
| Request and loan | Equipment, borrower, current stage, return arrangement, decision, relevant timestamps |
| Note | Parent request or loan, author, short text, time |

## Technical requirements

Class 12 demonstrates the eight screens on one phone with fictional sample records. Role selection presents the borrower, lender, and staff views of the same in-memory state. Restarting restores the sample records. Class 13 adds shared storage and sign-in.

- Accept an equipment request or an action on a phone, validate it, then store and retrieve the result.
- Run in Expo Go with Expo Go-compatible dependencies.
- Show loading, empty, unavailable, declined, and failed-save states.
- Enforce role and status rules before changing a shared loan. Collection follows approval, and receipt confirmation follows a reported return.
- Keep shared storage and authorization aligned with the Class 10 platform decision. Any one-device demonstration must be identified as local.

## Success criteria

- An outside tester can request a camera and identify the pickup instructions without assistance.
- An authorized tester can record handover and distinguish reported return from confirmed receipt.
- After Class 13 storage is connected, a saved request and status can be retrieved after a restart.
- The design log connects at least one wireframe revision to something observed during a prototype test.

## Milestones

| Milestone | What gets built | Done when |
| --- | --- | --- |
| Class 11 — Home | Rough screens, paper walkthrough, context files, and Expo home | A test informs the revised wireframes and the home opens in Expo Go |
| Class 12 — UI | Every wireframed screen, with sample data | The request-to-return flow can be walked through and recorded in Expo Go |
| Class 13 — Data | Stored records connected to the screens | An item or loan change survives restart and is visible in Expo Go |
| Class 14 — Testing | Usability sessions and confirmed fixes | Observed issues and resulting changes are documented |

## Assumptions and risks

The riskiest assumption is that borrowers, lenders, and staff will update the same record at the right moments. Adoption could suffer if staff need extra effort to find the right request. Participants may also interpret approval as collection or a return report as final confirmation.

## Open questions

- Can a first-time borrower find pickup instructions without being directed?
- Can staff quickly identify which camera is ready to hand over?
- Is a prepared pickup location practical for the participating lab?
