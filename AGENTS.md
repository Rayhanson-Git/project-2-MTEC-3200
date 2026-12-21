# Handoff Project Instructions

## Project overview

Handoff is an Expo prototype for campus equipment requests, pickup, and return. Read `PRD.md` and `PROGRESS.md` before starting a task. For each class, review Professor Dora's assignment page, slides, attachments, templates, and any recording before building.

## Tech stack

- Expo and React Native with TypeScript. The target is Expo Go.
- React Native primitives and `react-native-safe-area-context` for layout.
- Supabase Auth and the Data API provide Class 13 sign-in and shared records. The Expo client sends its publishable key and the signed-in user's access token.

## Commands

- Install packages with `npm install`. Use `npx expo install` for Expo-compatible native dependencies.
- Start the app with `npm start`.
- Check types with `npm run typecheck`, run the tests with `npm test`, and check the documents' links with `npm run check:links`.
- Export a native bundle with `npx expo export --platform ios` or `npx expo export --platform android`. Verify the prototype on a phone separately.

## Project structure

- `App.tsx` holds the native routes and the shared session state. Screen components and UI controls live in `src/`.
- `src/demo.ts` handles screen rules and loan transitions. `lib/supabase.ts` handles network reads and writes. `supabase/` contains the database setup and fictional seed data.
- `docs/` holds course deliverables. Supporting materials are grouped in `docs/research/`, `docs/design/`, `docs/testing/`, `docs/process/`, and `docs/presentation/`. Use the index in `docs/README.md` to find them.
- `tests/` holds the tests for the loan rules, pickup schedule, loan stages and colour contrast. `design/artwork.mjs` draws the images in `assets/illustrations/`, `assets/app-icon/`, and the README art.
- `src/tokens.ts` defines every colour (a light and a dark palette with the same names), type size, spacing step, radius and motion timing. Read colours through `useTheme()` and build styles with `makeStyles()` from `src/theme.tsx`, so both appearances work. Use the tokens and the controls in `src/ui.tsx` instead of new literals, and keep every animation behind the reduce-motion check in `src/motion.tsx`.
- `.github/skills/build-screen/` describes how to build an individual screen from the wireframes.

## Working rules

- Work on one screen or feature at a time. Check it against the spec and report which files changed and why.
- Use features from the PRD. Keep participant identities and account credentials out of source control. Keep project configuration secrets in `.env.local`.
- Use mobile-first layouts with clear labels, touch targets, and visible errors.
- Add a dated entry to `PROGRESS.md` after code changes. Keep the prompting log factual and distinguish participant observations from developer checks.

## Native rules

- Use Expo Go-compatible libraries. The course demo must run in Expo Go without custom native code or a paid developer account.
- Keep storage details out of screens and use readable names and short comments for non-obvious behavior.

## Out of scope

Full chat, payments, penalties, smart lockers, campus-wide imports, and app store release.
