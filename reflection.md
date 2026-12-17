# Project 2 Reflection

I started Handoff because students sometimes had to make another trip to campus just to ask for equipment. One photography student needed a camera for an assignment and returned the next day because the professor was unavailable. Club officers described a different version of the same problem. When one officer lent something, the others did not always know where it went.

I initially thought informal lending needed stricter rules. The interviews showed that flexible loans often worked. People already knew each other or could agree on when to return something. The part I wanted to fix was visibility. I gave borrowers a way to ask ahead and see the pickup details. I separated approval from collection and a reported return from a confirmed return, because each of those steps tells the next person something different.

The working-app reviews also changed what lenders could do. After my instructor pointed out that an equipment listing should have a title, description, pictures, and the lender’s name, I added those fields and made the catalog searchable. The listing is now useful before someone starts a request. Keeping the loan flow separate from the listing also made it easier to explain what the app saves. Supabase stores listing details and loan status in Postgres, and stores the photos in a private bucket.

My test notes capture the feedback, but I would take more detailed notes next time. I want to watch someone use the app without help and record the first place they hesitate. I would start with a borrower finding the pickup information after approval and a lender confirming a real handoff. Those two moments would show whether the shared record helps when people actually need it.

I presented Handoff in class on December 15. The final repository includes the slides, the original Expo Go walkthrough, and a later phone recording that shows an approved pickup after the app reloads.
