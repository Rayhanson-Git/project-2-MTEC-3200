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

## Class 14 working-app test

Harvey reported that participants tested the working app. His summary of the feedback was that the app worked well but the screens looked bland and too simple. This is a shared paraphrase. Individual roles, test dates, steps, pauses, and quotes were not supplied.

**Revision:** I gave Borrow equipment and My activity a clearer hierarchy, added distinct primary and secondary buttons, used readable status labels throughout the loan flow, and added an illustration of a camera handoff. After the first pass, Harvey reported that the image appeared clipped and the app still looked too similar. He selected a dark campus checkout direction with evergreen surfaces and amber tags. The second pass replaced the image with a full portrait, introduced borrower and lender navigation, and reshaped the home, listing, and loan screens. The feedback described the visual experience, so I kept the existing request, pickup, and return sequence. Borrower and lender signup were added as a separate project decision.

### Working-app task for recording or retesting

You need to borrow a camera for a class assignment. Request one and find out where you will pick it up once it is approved.

Let the tester think aloud and navigate unaided. End when they find the pickup information or get stuck. Capture the participant code and date, what they tried, any pause or wrong turn, their exact feedback if recorded, and whether they reached the pickup information. Keep participant names and contact details out of the repo.

### Developer verification

- The hosted database test created borrower and lender profiles, verified that a public signup could not claim staff, and checked lender ownership. A request went through approval, collection, return reporting, and receipt confirmation. Temporary fixtures were rolled back.
- Developer checks and the Class 11 paper walkthrough are separate from the two working-app participant records.
