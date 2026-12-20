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

[Revised wireframes](../design/wireframes.jpg)

## Class 14 working-app tests

P5 and P7, who took part in my initial interviews, tried the working app. I recorded the shared feedback on December 8, 2026. I did not record a separate session date for P7.

| What they tried | What they noticed | What I changed |
| --- | --- | --- |
| Find where to create an account | The small **Create an account** line was easy to miss. It looked out of place next to the other controls. | I moved account creation to a full-width button above the sign-in fields. |
| Find where to sign out | They looked for a profile or settings screen. **Sign out** was a small text action on Home. | I added an **Account** tab with the account name, role, and a full-width **Sign out** button. |

These are paraphrases of the shared observations. The notes cover how testers found the account controls. I did not record whether either tester completed a full loan.

### Instructor feedback on listings

My instructor suggested titles, photos, descriptions, and the lender’s account name. I added those details and made the catalog searchable. In the follow-up redesign I brought the lender, department, pickup location, and availability onto the catalog cards so borrowers can compare listings before asking to borrow.

[ShareGrid equipment discovery](https://support.sharegrid.com/en/articles/12110526-how-to-rent-equipment-on-sharegrid) · [Indianapolis Public Library borrowing catalog](https://indypl-lot.myturn.com/library/)

### Borrowing task for a follow-up test

You need to borrow a camera for a class assignment. Request one and find out where you will pick it up once it is approved.

Let the tester think aloud and navigate unaided. End when they find the pickup information or get stuck. Capture the participant code and date, what they tried, any pause or wrong turn, their exact feedback if recorded, and whether they reached the pickup information. Keep participant names and contact details out of the repo.

### Developer verification

- The hosted database test created borrower and lender profiles, verified that a public signup could not claim staff, and checked lender ownership. A request went through approval, collection, return reporting, and receipt confirmation. Temporary fixtures were rolled back.
