# Handoff Project Instructions

## Project

Handoff is a mobile campus equipment lending prototype. Read `PRD.md` and `PROGRESS.md` before changing a screen or workflow. Use the research and wireframes under `docs/` for context.

## Stack and commands

- Expo, React Native, TypeScript, and Expo Go.
- Install packages with `npm install`. Start Expo with `npm start`.
- Run `npm run typecheck` to check types.
- Keep screen layouts and data access separate. Use the Expo-compatible versions of native modules.

## Implementation

- Use clear status labels. Approval, physical collection, reported return, and confirmed return are distinct events.
- Keep flexible returns and lender-managed inventory. Store notes on their request or loan.
- Keep participant identities out of test fixtures. Never commit credentials.
- Use accessible labels and visible feedback for failed saves. Update `PROGRESS.md` after milestones and maintain the course prompting log.
