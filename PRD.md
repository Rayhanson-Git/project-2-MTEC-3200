# Handoff Product Requirements

## Overview

Handoff helps students request campus equipment and helps lenders coordinate pickup and return. Students can see the current status before making a trip. Lenders own their equipment listings and can arrange handoff with authorized staff.

## Target users

- Student borrowers who need equipment for a class or club activity.
- Campus lenders who manage equipment in a lab, department, or club.
- Authorized staff who can record a handover or return on a lender's behalf.

## Design evidence

P5's delayed camera request motivates requesting before a visit. P4 and P5 suggested staff-assisted handover. P5 also suggested short notes to explain pickup or return. See [storyboard feedback](docs/storyboard-feedback.md) for the actual sessions.

## Milestones

| Milestone | Acceptance check |
| --- | --- |
| Class 11 — Wireframes and setup | Map the request and handoff from each role, revise after a paper walkthrough, and show the home screen in Expo Go. |
| Class 12 — UI | Each wireframed screen works with sample data. A borrower can request a camera, a lender can decide, and pickup and return are visible as distinct steps. |
| Class 13 — Stored data | The same flow reads and writes stored records. A submitted request and its status can be reopened after restart. |
| Class 14 — Test and fix | Observe a borrower and a lender or staff member using the prototype. Record behavior, fix observed issues, and recheck the affected steps. |

## Prototype scope

- Borrower views available equipment, requests an item, reads the decision and pickup instructions, adds an in-use note, and reports a return.
- Lender adds and updates listings, marks items unavailable, approves or declines requests, and adds pickup instructions. A loan may have an agreed date or a flexible return.
- Lender or authorized staff records actual collection and confirms receipt after the borrower reports a return.
- The UI shows empty, unavailable, rejected, and failed-save states. Only one active handoff can reserve an item.

Expo and React Native target Expo Go. For the first runnable prototype, roles share a SQLite database on one device. Account authentication, authorization across devices, and Supabase sync are required for a shared campus pilot. Use fictional test records for the local demo.

## Open questions

- Can a student find pickup instructions and explain whether the equipment is already collected?
- Can a lender tell that a reported return still needs receipt confirmation?
- What role should be allowed to use each pickup location in a campus pilot?
