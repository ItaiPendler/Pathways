# Copilot instructions — Pathways

Pathways is a Hebrew, RTL website that shows the phone menus of Israeli companies before you call. The full plan is in **`PROJECT.md` at the repo root. Read it before any task** and follow its build order (section 9) one step at a time, starting with step 1. Step 0 (the dial test) is skipped for now. Don't write Firebase or rules tests unless asked; use the real Firebase project (mark fake dev data with "דוגמה").

## Stack (do not change)
- React + TypeScript, built with Vite (existing project)
- Firebase: Cloud Firestore + silent Anonymous Authentication, modular SDK (v9+ imports)
- Use the project's existing router and styling. Don't add Next.js, Supabase, a backend server, or a new UI/styling framework.
- Check whether the project already has a library for something before adding a dependency.

## Always
- At the end of each build step, tell the project owner what they can check (commands to run, pages to open, what they should see).
- UI is **Hebrew only** and **RTL**. Use logical CSS (start/end), never left/right.
- Wrap phone numbers and menu keys in `dir="ltr"` or `<bdi>` inside Hebrew text.
- The keypad is always `1 2 3 / 4 5 6 / 7 8 9 / * 0 #`, laid out left to right, even in RTL. One `Keypad` component serves browsing and editing.
- Use only the design tokens from section 6.1 of `PROJECT.md` (colors, text sizes, spacing, corners, buttons). No raw hex values or font sizes in components.
- All UI text comes from `src/strings/he.ts`. All limits come from `src/config/limits.ts`. No hard-coded strings or numbers in components.
- A company has one or more phone numbers (`lines`), and each has its own menu tree. Each option's `after` is `submenu`, `end` or `agent`.
- Tree, path, search, dial and validation logic are pure functions in `src/lib/` with unit tests. Never mutate a tree; return a new one.
- Every save goes through one `saveCompany` function, which bumps `version` by 1 and sets `updatedAt` and `lastEditedBy`. **Last save wins**: no edit-conflict check in the MVP.
- A menu that has options can never be saved as empty.
- Every screen that can be shared has its own URL (section 5.0 of `PROJECT.md`).
- TypeScript strict mode, no `any` without a reason in a comment.
- Mobile-first, accessible (real buttons, keyboard support, Hebrew `aria-label`s), with loading and error states for every Firestore call.

## Never (MVP scope)
- No edit history, revisions or restore yet
- No edit-conflict check yet
- No "full menu" tree view
- No logo uploads (use the fixed icon set)
- No visible login, accounts, moderation, voting, comments or ratings
- No English UI or language toggle
- No deleting companies or numbers from the app
- Nothing from the "Later" list in `PROJECT.md` unless asked
