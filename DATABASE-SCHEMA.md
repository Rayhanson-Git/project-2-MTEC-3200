# Handoff database schema

This schema supports the Handoff Expo app. Borrowers, lenders, and authorized staff use the same equipment and loan records. An equipment request stays in one `loans` row as it moves through approval, collection, and return.

## Accounts and staff access

Profiles store the display name, campus affiliation, bio, and a private Storage avatar path. Signed-in Handoff members can read lender profiles in the catalog. The `profile_contacts` table stores the contact email and phone and allows only the account owner to access them. The email used to sign in is separate. `save_member_profile` saves profile and contact edits together and checks the prior profile revision. The private `handoff-avatars` bucket accepts JPEGs up to 512 KB and protects the current avatar from removal until a replacement has been saved.


The signup trigger in [account-signup.sql](supabase/account-signup.sql) inserts the requested borrower or lender profile when Supabase Auth creates an email account. A lender supplies a listing name. Signup cannot assign staff access. Existing profile roles and display names are preserved.

### `profiles`

| Column | Type | Required | Purpose |
| --- | --- | --- | --- |
| `id` | `uuid` | Yes | Primary key and reference to the signed-in Supabase Auth user. |
| `role` | `text` | Yes | `borrower`, `lender`, or `staff`. Role assignments are managed separately from the prototype's screen navigation. |
| `display_name` | `text` | Yes | Short display label. For a lender, this can be the lab name shown on a listing. |
| `created_at` | `timestamptz` | Yes, generated | Profile creation time. |

### `staff_access`

| Column | Type | Required | Purpose |
| --- | --- | --- | --- |
| `id` | `uuid` | Yes, generated | Primary key. |
| `lender_id` | `uuid` | Yes | References `profiles.id` for the lender who authorizes the staff member. |
| `staff_id` | `uuid` | Yes | References `profiles.id` for the authorized staff member. The lender and staff pair is unique. |
| `created_at` | `timestamptz` | Yes, generated | Time access was granted. |

## Equipment

### `equipment`

| Column | Type | Required | Purpose |
| --- | --- | --- | --- |
| `id` | `uuid` | Yes, generated | Primary key. Replaces the sample text ID. |
| `lender_id` | `uuid` | Yes | References the lender's `profiles.id`. The lender's display name supplies the sample `lender` label. |
| `name` | `text` | Yes | Name from the equipment listing. |
| `department` | `text` | No, defaults to empty | Department, lab, or club associated with the listing, up to 80 characters. |
| `category` | `text` | No | Optional equipment category used by the catalog filter. |
| `description` | `text` | No, defaults to empty | What is included and any limitations, up to 1,200 characters. |
| `condition` | `text` | No, defaults to unspecified | Legacy field retained for existing records. New listings use the database default. |
| `photo_paths` | `text[]` | No, defaults to empty | Ordered private Storage paths. The first is the cover photo. |
| `listing_revision` | `integer` | Yes, managed by the database | Rejects an edit when a newer saved revision exists. |
| `pickup_location` | `text` | Yes | Default pickup location (`pickupLocation`). |
| `available` | `boolean` | Yes | Whether the lender makes the item available for requests. An approved, collected, or return-reported loan also reserves the item. |
| `created_at` | `timestamptz` | Yes, generated | Time the listing was created. |

### Listing photos

Browse searches the existing catalog view by equipment title, lender, department, pickup location, description, and category.

The app resizes selected photos and converts them to JPEG before upload. The private `handoff-listing-photos` bucket accepts JPEGs up to 2 MB. Lenders can upload to their own folder. Signed-in users with a Handoff profile can view photos attached to a catalog listing. Unattached photos are accessible only to their uploader. An edit removes replaced files only after the listing saves, and the storage policy protects files that are still attached.

## Requests and loans

### `loans`

| Column | Type | Required | Purpose |
| --- | --- | --- | --- |
| `id` | `uuid` | Yes, generated | Primary key. |
| `equipment_id` | `uuid` | Yes | References `equipment.id` (`equipmentId` in the prototype). |
| `borrower_id` | `uuid` | Yes | References the requesting borrower's `profiles.id`. |
| `status` | `text` | Yes | `pending`, `approved`, `declined`, `onLoan`, `returnReported`, or `returned`. New requests start as `pending`. |
| `expected_return` | `text` | No | Proposed return arrangement (`expectedReturn`). Free text supports a date, “Same day,” or a flexible arrangement. |
| `pickup_location` | `text` | No | Location recorded at approval. Required once approved so a later listing edit does not change the existing pickup arrangement. |
| `created_at` | `timestamptz` | Yes, generated | Time the borrower sent the request. |
| `decided_at` | `timestamptz` | After decision | Time the lender approved or declined the request. |
| `collected_at` | `timestamptz` | After collection | Time the lender or authorized staff handed over the item. |
| `return_reported_at` | `timestamptz` | After return report | Time the borrower reported the return. |
| `returned_at` | `timestamptz` | After receipt confirmation | Time the lender or authorized staff confirmed physical receipt. |

The borrower can submit a request, add an in-use update, and report a return. The lender who owns the equipment can approve or decline. That lender or their authorized staff can record collection and confirm receipt. The database should enforce these transitions and allow only one reservation or active loan per item at a time. A borrower may have one pending request per item.

## Notes

### `loan_notes`

| Column | Type | Required | Purpose |
| --- | --- | --- | --- |
| `id` | `uuid` | Yes, generated | Primary key. |
| `loan_id` | `uuid` | Yes | References `loans.id`. |
| `author_id` | `uuid` | Yes | References the note author's `profiles.id`. |
| `kind` | `text` | Yes | `request`, `decision`, `usage`, or `return`. These map to `requestNote`, `decisionNote`, `usageNote`, and `returnNote` in the prototype. |
| `body` | `text` | Yes | Short note text. Omit the row if an optional note is blank. |
| `created_at` | `timestamptz` | Yes, generated | Time the note was saved. |

Loan notes follow the same access rules as their parent loan. When an action changes a loan and adds a note, both writes should succeed together.

## Example rows

These examples use [the fictional prototype records](lib/sample-data.ts). Labels in the reference columns stand in for UUIDs created when the referenced rows are inserted. Generated IDs and creation times are omitted. The role records below are fictional setup records so each sample loan has an owner and author.

| Profile label | Role | Display name |
| --- | --- | --- |
| `borrower` | `borrower` | Demo borrower |
| `photo-lender` | `lender` | Photography Lab |
| `media-lender` | `lender` | Media Lab |
| `photo-staff` | `staff` | Photography Lab desk staff |

| Lender reference | Staff reference |
| --- | --- |
| `photo-lender` | `photo-staff` |

| Equipment label | `name` | Lender reference | `pickup_location` | `available` |
| --- | --- | --- | --- | --- |
| `camera` | Mirrorless camera | `photo-lender` | Photography Lab desk | `true` |
| `recorder` | Audio recorder | `media-lender` | Media Lab front desk | `true` |
| `tripod` | Camera tripod | `photo-lender` | Photography Lab desk | `false` |

| Loan label | Equipment reference | Borrower reference | `status` | `expected_return` | `pickup_location` |
| --- | --- | --- | --- | --- | --- |
| `sample-recorder` | `recorder` | `borrower` | `approved` | Same day | Media Lab front desk |
| `sample-camera` | `camera` | `borrower` | `returned` | — | Photography Lab desk |
| `sample-tripod` | `tripod` | `borrower` | `declined` | — | — |

The Class 12 records had no timestamps for these actions. These fictional UTC values give the sample loans a consistent history. Set the seed loans' `created_at` to `2026-12-01 14:00+00` so their existing actions follow the initial request. For new requests, use the generated creation time.

| Loan reference | `decided_at` | `collected_at` | `return_reported_at` | `returned_at` |
| --- | --- | --- | --- | --- |
| `sample-recorder` | `2026-12-01 14:15+00` | — | — | — |
| `sample-camera` | `2026-12-01 14:30+00` | `2026-12-01 15:00+00` | `2026-12-01 16:30+00` | `2026-12-01 16:45+00` |
| `sample-tripod` | `2026-12-01 15:15+00` | — | — | — |

| Loan reference | Author reference | `kind` | `body` |
| --- | --- | --- | --- |
| `sample-recorder` | `media-lender` | `decision` | Pick up during open lab hours. |
| `sample-camera` | `borrower` | `return` | Left with the desk attendant. |
| `sample-tripod` | `photo-lender` | `decision` | This tripod is being repaired. |

## Class 13 verification

| Screen | Records to read or save |
| --- | --- |
| Home | Read the signed-in profile and show the actions its role can use. |
| Equipment | Read equipment and its current availability. |
| Item and request | Read the selected item. Save a loan and an optional request note. |
| My activity | Read the borrower's loans and their equipment details. |
| Review request | Read the request and its notes. Save the decision, pickup instructions if approved, and any decision note. |
| Loan details | Read the loan, equipment, and notes. Save the authorized action and any note. |
| Lending desk | Read listings and loans the lender or assigned staff member can access. |
| Equipment listing | Read and save the lender's own equipment listing. |

The live Supabase setup is in [schema.sql](supabase/schema.sql), with optional fictional starter rows in [seed.sql](supabase/seed.sql). Expo uses Supabase Auth and the Data API. Sign in again after reopening Expo Go because the app keeps the access token in memory for the current session.

In Expo Go, sign in as the demo borrower and request the camera. Close and reopen the app and check that the request is still in **My activity**. Sign in as the Photography Lab lender and open the same request from the **Lending desk**. In Supabase Table Editor, find the matching `loans` row. Repeat the restart check after a lender status change. Verify that an unrelated account cannot see or change the request.

[Project data requirements](PRD.md#data) · [Class 13 lecture and assignment](https://app.notion.com/p/f1c3d2939d2f8224909e81ac606a1456)

New return proposals use ISO timestamps in the existing `expected_return` field. Approval notes store a structured pickup location, timestamp, and optional directions so older approval notes remain readable and the existing loan transaction can save the schedule with the approval. The listing’s default pickup location stays on the equipment record.
