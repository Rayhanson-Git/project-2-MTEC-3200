# Class 12 Code Trace

## What happens when I tap Send request?

| Step | Code | What happens |
| --- | --- | --- |
| 1. Open the camera | [src/borrower.tsx, line 22](../src/borrower.tsx#L22), [App.tsx, line 52](../App.tsx#L52) | The camera button opens the request route with the camera’s ID. The app uses that ID to look up the item and show its form. |
| 2. Enter the optional details | [src/borrower.tsx, line 36](../src/borrower.tsx#L36), [src/ui.tsx, line 58](../src/ui.tsx#L58) | The expected return and note stay in the form as I type. |
| 3. Tap Send request | [src/borrower.tsx, line 51](../src/borrower.tsx#L51), [src/ui.tsx, line 32](../src/ui.tsx#L32) | The shared button runs the form’s callback, which sends a request event to the reducer with the two form values. |
| 4. Check the item | [src/demo.ts, line 145](../src/demo.ts#L145), [src/demo.ts, line 103](../src/demo.ts#L103) | The reducer checks that the item still exists, can be requested, and has no pending request from the demo borrower. |
| 5. Create the request | [src/demo.ts, line 151](../src/demo.ts#L151) | The reducer creates a loan record with a unique ID, the camera’s ID, the optional details, and a pending status. |
| 6. Show My activity | [src/demo.ts, line 158](../src/demo.ts#L158), [App.tsx, line 57](../App.tsx#L57), [src/borrower.tsx, line 65](../src/borrower.tsx#L65) | The reducer adds the record to the front of the list and switches to My activity, where the camera shows “Waiting for approval.” |

## Where the same request goes next

- [Lender review](../src/lending.tsx#L23) shows pending requests. [Approval](../src/demo.ts#L165) saves the pickup location and optional note and moves the request to Approved.
- [Loan details](../src/loan-details.tsx#L13) reads the current status and displays only the actions available to that demo role. The [loan rules](../src/demo.ts#L184) check the action again before updating the record.
- Collection moves the item to On loan. The borrower’s [return report](../src/demo.ts#L194) moves it to Return reported. The loan closes after the lender or staff member chooses Confirm receipt.

## Questions for the walkthrough

**What is a reducer here?** It receives the current demo state and an event, then returns the next state. A successful request changes the list, the screen, and the confirmation message together.

**How does the lender see the same request?** The role choices open different views of the same session in [App.tsx](../App.tsx#L20). The request stays in memory as I switch views on this phone.

**What survives a restart?** A fresh session starts with the fictional records in [lib/sample-data.ts](../lib/sample-data.ts). Supabase storage and sign-in belong to Class 13.

**Why are there two steps for a return?** The student reports having dropped the equipment off. Staff checks the item back in and closes the loan after receiving it.
