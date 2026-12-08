# Handoff database schema

Handoff stores its Class 13 prototype records in AsyncStorage on one phone. Borrower, lender, and staff views open the same records on that phone. The role buttons select a demo view.

## Stored document

| Key | Value type | Required | Purpose |
| --- | --- | --- | --- |
| `version` | number | Yes | Format version. The current value is `1`. |
| `equipment` | array of equipment records | Yes | Saved listings. |
| `loans` | array of loan records | Yes | Saved requests and handoffs, including notes. |
| `nextId` | positive integer | Yes | Counter shared by new listings and requests. |

The application stores this document as JSON at the key `handoff:records`. The [fictional starting records](lib/sample-data.ts) are written on first launch. The data is saved together after each accepted change so a loan and its notes reopen together. The screen, selected view, and temporary messages belong to the current session.

## Equipment records

| Field | Type | Required | Purpose |
| --- | --- | --- | --- |
| `id` | string | Yes | Unique item ID. |
| `name` | string | Yes | Equipment label shown in the list. |
| `lender` | string | Yes | Lab or lending desk label. |
| `pickupLocation` | string | Yes | Default pickup location. |
| `available` | boolean | Yes | Whether the lender offers the item. An approved, collected, or return-reported loan also reserves the item. |

| ID | Name | Lender | Pickup location | Available |
| --- | --- | --- | --- | --- |
| `camera` | Mirrorless camera | Photography Lab | Photography Lab desk | `true` |
| `recorder` | Audio recorder | Media Lab | Media Lab front desk | `true` |
| `tripod` | Camera tripod | Photography Lab | Photography Lab desk | `false` |

## Loan records

| Field | Type | Required | Purpose |
| --- | --- | --- | --- |
| `id` | string | Yes | Unique request and loan ID. A request keeps this ID through return. |
| `equipmentId` | string | Yes | Refers to an equipment ID in the same document. |
| `status` | string | Yes | `pending`, `approved`, `declined`, `onLoan`, `returnReported`, or `returned`. |
| `expectedReturn` | string | No | Optional requested return arrangement. |
| `requestNote` | string | No | Note added when the borrower requests the item. |
| `decisionNote` | string | No | Note added during approval or decline. |
| `pickupLocation` | string | No | Pickup location recorded at approval. |
| `usageNote` | string | No | In-use update. |
| `returnNote` | string | No | Note added when the borrower reports a return. |

| ID | Equipment ID | Status | Extra fields |
| --- | --- | --- | --- |
| `sample-recorder` | `recorder` | `approved` | Return same day, Media Lab front desk, “Pick up during open lab hours.” |
| `sample-camera` | `camera` | `returned` | Photography Lab desk, “Left with the desk attendant.” |
| `sample-tripod` | `tripod` | `declined` | “This tripod is being repaired.” |

## Expo Go restart check

1. Open Handoff in Expo Go on a phone. Request the mirrorless camera with a short note.
2. Wait for **Request sent**, then close and reopen Handoff in Expo Go.
3. Open **Borrow equipment → My activity** and check that the new request and note are still there.
4. Open **Lend equipment → Lending desk**, approve the same request, then close and reopen Handoff again.
5. Confirm **My activity** now shows the approved request and pickup location. Check **Staff handoffs** for the same camera.
6. Record collection and complete return reporting and receipt confirmation. Reopen the demo and confirm the closed request still shows **Return confirmed**.

[Project data requirements](PRD.md#data) · [Class 13 lecture and assignment](https://app.notion.com/p/f1c3d2939d2f8224909e81ac606a1456)
