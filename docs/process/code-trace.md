# Code trace

## What happens when I tap Send request?

| Step | Code | What happens |
| --- | --- | --- |
| 1. Enter the request | [RequestScreen](../../src/borrower.tsx) | The screen opens the system date and time controls and holds the selected return in form state. Send request requires a future time and dispatches its ISO timestamp. |
| 2. Check current app state | [useHandoff](../../src/use-handoff.ts) and [demoReducer](../../src/demo.ts) | The app checks that the item is available and the borrower has no pending request for it. It stops if a local rule fails. |
| 3. Send the authenticated write | [writeHandoff](../../lib/supabase.ts) | The app calls `handoff_loan_action` with the item ID and form values. The request uses the signed-in user's token. |
| 4. Save the request | [loan_action](../../supabase/schema.sql) | Postgres finds the caller from the Auth token, checks the borrower role and the current item state, and stores a pending loan with the proposed return in the same transaction. |
| 5. Read the stored result | [readHandoff](../../lib/supabase.ts) and [ActivityScreen](../../src/borrower.tsx) | The app reads the visible records and opens My activity. The new record shows Waiting for approval. Refresh records loads changes made by the lender. |

## Why track two return steps?

The borrower can report having dropped off the equipment. The lender or authorized staff checks the item back in and confirms receipt. The database stores these as separate stages so the lending desk can see which returns still need attention.

## What survives closing Expo Go?

The loan and notes stay in Supabase. After reopening and signing in, the app reads those same records. The current sign-in session lives in memory and can require signing in again.
