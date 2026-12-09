# Wireframe Feedback

**Prototype shown:** [Initial Class 11 Handoff wireframes](https://github.com/Rayhanson-Git/project-2-MTEC-3200/blob/c277a7fcc66455b61821c20e83d7899a4c1765ce/docs/wireframes.jpg).  
**Documentation:** I summarized what a classmate said he would tap while looking at the sketches. The comments below are paraphrases.

## Participant 1 (T1)

- **Who they are:** A classmate walking through the borrower side of Handoff.
- **Format:** Static screen walkthrough.

### Task

You need a camera from the Photography Lab for an assignment. Walk through how you would request one and find out where to pick it up.

### Reactions by step

- **Home:** He said he would start with the campus equipment option.
- **Equipment:** He would open the camera listing and choose the camera he wanted.
- **Request:** He would send the request for that camera.
- **My activity:** He would open the request he had just sent to check it.

### Notes

- **What was unclear?** He said parts felt a little vague. He needed to look over everything on the page before he felt ready to tap through.
- **How far did he get?** He described the expected path from opening campus equipment through viewing his request. His response to the final pickup location was not recorded.

## Summary

He found the borrowing path, but the next action took more scanning than expected. I made **Borrow equipment** the strongest action on the home screen, followed by **View camera** and **Send request** on their own screens. I moved secondary navigation out of the main action area and added a clear confirmation and approval status to the activity screen.

[Revised wireframes](wireframes.jpg)

## Class 14 working-app reviews

Two people tried the working Handoff prototype and gave me feedback afterward. The reviews below are paraphrases. I recorded them during the Class 14 closeout. The exact session dates and tap-by-tap observations were not captured.

### T2 · Friend

- **Activity and outcome:** Tried the working app and gave feedback afterward. I did not record the task they chose, where they paused or tapped, or whether they completed a specific loan.
- **Feedback:** My overall takeaway from the two reviews was that the app worked, but the screens felt plain. I did not keep a separate quote or attribute that summary to either person individually.
- **Change:** I made the main actions and loan statuses easier to spot, then redesigned the borrower and lender screens and gave each role its own navigation. I kept the request, pickup, and return sequence.

### T3 · Instructor

- **Activity and outcome:** Tried the working app and commented on what lenders should be able to include when posting equipment. I did not record individual taps, pauses, or whether a loan was completed.
- **Feedback:** A lender should be able to add photos, a title, and a description, and the listing should show the lender’s account name. The browsing experience should feel familiar to someone who has used an online marketplace.
- **Change:** I added lender-managed listings with photos, condition, description, and pickup details. The catalog shows the lender name, cover photo, and availability. Borrowers can search, open the listing, and request the item.

[Marketplace listing reference](https://www.ebay.com/sellercenter/listings/create-listings) · [Library of Things borrowing reference](https://www.ramseylibrary.org/libraryofthings)

### Borrowing task for a follow-up test

You need to borrow a camera for a class assignment. Request one and find out where you will pick it up once it is approved.

Let the tester think aloud and navigate unaided. End when they find the pickup information or get stuck. Capture the participant code and date, what they tried, any pause or wrong turn, their exact feedback if recorded, and whether they reached the pickup information. Keep participant names and contact details out of the repo.

### Developer verification

- The hosted database test created borrower and lender profiles, verified that a public signup could not claim staff, and checked lender ownership. A request went through approval, collection, return reporting, and receipt confirmation. Temporary fixtures were rolled back.
- Developer checks and the Class 11 paper walkthrough are separate from the two working-app participant records.
