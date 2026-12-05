# Pathways — Project Plan (MVP)

> This is the main plan for building the Pathways MVP. Read it fully before starting a task, and work through the **Build order** (section 9) one step at a time.
>
> **No Firebase emulator:** the project works against a real Firebase project. Use a separate Firebase project for development, never the live one.
>
> **Design:** every screen is designed on the Pathways design canvas: https://claude.ai/artifact/5UQ6s4bhGkFn9MtCuRu8iK. Screen names in this plan (like "screen 1 · מסך חברה" or "E2") match the frame names there. When this plan and the canvas disagree, this plan wins. When the plan doesn't say, match the canvas.

---

## 1. Overview

**Pathways** shows people the phone menu of a company _before_ they call it. Instead of listening to "press 1 for… press 2 for…", the user picks the company and the number, taps through the menu on an on-screen keypad (or searches for what they need), and gets the exact path to it (for example `2 ← 1`). On a phone, they can tap once to dial the number with the path already added.

- **Market:** Israel. The UI is in **Hebrew only** and fully **right-to-left (RTL)**.
- **Data source:** users. Anyone can add a company, add a number, and add or fix menu options. There is **no login** in the MVP. At launch, the project owner fills in the first companies himself, using the app's own editor.
- **Safety net:** companies and numbers can't be deleted from the app, a menu can't be emptied, and Firestore backups let an admin restore bad data from the Firebase console. In-app edit history and an edit-conflict check are planned for later (section 10).

### In scope for the MVP

- Home: company list with search
- Companies with **several phone numbers**, each with its own label and its own menu
- Browsing a menu as **one full-screen keypad per level**
- **Result screen** with the full path, notes, last-updated date and tap-to-dial
- **Search inside a company**, across all of its numbers
- Adding a company (2 steps) and adding a number
- **Menu editor** in the same keypad style
- Empty-menu and not-found screens
- A short disclaimer and privacy note

### Out of scope for now (do NOT build)

- Edit history, revisions or restoring old versions (section 10)
- Edit-conflict check: **last save wins** in the MVP (section 10)
- "Full menu" view showing the whole tree on one screen (section 10)
- Real company logos or image uploads (the MVP uses a fixed icon set)
- Deleting companies or numbers from the app
- User accounts, profiles or visible login
- Moderation queues, voting, reporting or reputation
- English or other languages / language toggle
- Automated menu recording, transcription or calling
- Comments, ratings or reviews
- Admin dashboard (admins use the Firebase console)
- A separate desktop design (on desktop, show the phone layout centered, max width 480 px)

---

## 2. Tech stack

Use the **existing project**. Do not switch frameworks or add a server.

- **React + TypeScript**, built with **Vite** (already set up)
- **Firebase**:
  - **Cloud Firestore** for data
  - **Firebase Anonymous Authentication** — used silently in the background, with no login screen. It gives each browser an ID so security rules can require an authenticated request and so edits can be traced.
  - Use the **modular Firebase SDK** (v9+ style imports, e.g. `import { doc, getDoc } from "firebase/firestore"`).
- **Routing:** use the router already in the project. If there is none, add `react-router-dom`.
- **Styling:** use the project's existing styling approach, with the design tokens in section 6.1.

Before adding any new dependency, check whether the project already has something that does the job.

---

## 3. Project structure

Follow the existing folder layout. If the project has no clear structure yet, use this:

```
src/
  firebase/          # Firebase init, auth, Firestore helpers (incl. saveCompany)
  types/             # Shared TypeScript types (Company, PhoneLine, MenuNode)
  config/limits.ts   # All limits from section 4.3
  lib/               # Pure logic: tree helpers, path encoding, search, dial links, validation
  pages/             # One component per route
  components/        # Reusable UI (Keypad, KeypadKey, ScreenHeader, PathTrail, PathCard, BottomSheet, Dialog, ...)
  styles/tokens.css  # Design tokens (section 6.1)
  strings/he.ts      # All Hebrew UI text in one place
```

Rules:

- Keep tree, path, search, dial-link and validation logic in `src/lib/` as **pure functions with unit tests**. UI components should not contain this logic.
- All UI text lives in `src/strings/he.ts`. Do not hard-code Hebrew strings inside components.
- One `Keypad` component is used for browsing **and** editing (with a `mode` prop), so both always look the same.

---

## 4. Data model (Firestore)

### 4.1 Types

```ts
// What happens after pressing a key.
export type NodeAfter =
  | "submenu" // another menu follows (children holds it)
  | "end" // the path ends here
  | "agent"; // the path ends here and reaches a human representative (key is highlighted)

// A single option in a phone menu.
export interface MenuNode {
  id: string; // stable unique id (crypto.randomUUID())
  key: string; // what to press: "0"-"9", "*", or "#". "*" and "#" are ordinary keys with no special "back" behavior; going back is the back arrow's job
  label: string; // what this option is, in Hebrew, e.g. "כרטיסי אשראי"
  note?: string; // optional, e.g. "יבקשו להקיש תעודת זהות ואחריו #"
  after: NodeAfter;
  children: MenuNode[]; // only used when after === "submenu"; [] otherwise
}

// One phone number of a company, with its own menu.
export interface PhoneLine {
  id: string; // stable unique id
  label: string; // what the number is for, e.g. "לקוחות פרטיים", "עסקים", "התקשרות מחו״ל"
  phoneNumber: string; // e.g. "*2401", "03-1234567", "1-800-123-456", "+972-3-1234567"
  tree: MenuNode[]; // the first menu you hear; [] = not mapped yet
  updatedAt: Timestamp; // last time this number or its menu was saved (shown as "last updated")
}

export type CompanyIcon =
  | "bank"
  | "insurance"
  | "health"
  | "electricity"
  | "cellular"
  | "internet"
  | "water"
  | "other";

export interface Company {
  id: string; // Firestore document id
  name: string; // Hebrew name, e.g. "בנק לאומי"
  nameEn?: string; // optional English name, used only for search
  icon: CompanyIcon; // picked from the fixed icon set
  lines: PhoneLine[]; // at least one
  version: number; // +1 on every save (not checked in the MVP; ready for the conflict check in section 10)
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastEditedBy: string; // anonymous auth uid of the last person who saved
}
```

### 4.2 Collections

```
companies/{companyId}   -> Company   (all of its numbers and menus live in this one document)
```

Why one document per company: phone menus are small, so one read loads everything a company needs, including search across all of its numbers. Firestore's 1 MB document limit is far above any real company. It also makes edit history easy to add later: each version can be saved as a full snapshot in a `revisions` subcollection without changing this document.

### 4.3 Limits

Define all of these once in `src/config/limits.ts` and use the constants everywhere (validation, the editor, error messages). Never hard-code the numbers elsewhere.

| Constant                | Value | Rule                                       |
| ----------------------- | ----- | ------------------------------------------ |
| `MAX_TREE_DEPTH`        | 8     | Levels of menus under a number             |
| `MAX_OPTIONS_PER_LEVEL` | 12    | One per keypad key: `1`–`9`, `*`, `0`, `#` |
| `MAX_LINES_PER_COMPANY` | 10    | Phone numbers per company                  |
| `LABEL_MAX`             | 80    | Option label: 1–80 characters              |
| `NOTE_MAX`              | 200   | Option note: up to 200 characters          |
| `LINE_LABEL_MAX`        | 40    | Number label: 1–40 characters              |
| `COMPANY_NAME_MAX`      | 60    | Company name: 1–60 characters              |

Other rules:

- `key` is exactly one of `0-9`, `*`, `#`, and **unique among siblings**. (The editor makes this automatic: you add an option by tapping a free key.)
- `phoneNumber`: digits, `*`, `-`, `+` and spaces only; 3–20 characters. Two numbers in the same company can't be the same number.
- An option with `after: "submenu"` must have at least one option inside it when saved. Otherwise show an error on that key asking to add options or switch it to "נגמר כאן".
- Options with `after: "end"` or `"agent"` always have `children: []`.

---

## 5. Screens and features

Every feature lists **acceptance criteria**. A step is done only when all of its criteria pass.

### 5.0 Routes and links

Every screen a user might want to share has its own URL, so someone can send a friend a link straight to a result ("here's how to reach a person at the bank").

| Route                                              | Screen                                                                                       |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `/`                                                | Home                                                                                         |
| `/new`                                             | Add company (A1 → A2)                                                                        |
| `/c/:companyId`                                    | Choose a number. If the company has exactly one number, go straight to its menu              |
| `/c/:companyId/:lineId`                            | Menu at the top level                                                                        |
| `/c/:companyId/:lineId?path=2,1`                   | Menu at a deeper level, **or** the result screen if the path ends on an `end`/`agent` option |
| `/c/:companyId/:lineId/edit` (+ optional `?path=`) | Menu editor at that level                                                                    |
| `/c/:companyId/new-number`                         | Add a number to an existing company (A2)                                                     |
| `/about`                                           | About, disclaimer and privacy                                                                |
| anything unknown                                   | Not found (P2)                                                                               |

- The `path` parameter is the keys pressed, comma-separated. Encode it with `encodeURIComponent`, so `#` becomes `%23`. Put the encoding and decoding in `src/lib/path.ts`, with tests.
- An invalid path (a key that doesn't exist at that level) shows the deepest valid level, not an error.
- The browser back button moves back one level, like the on-screen back arrow.

### 5.1 Home — `/` (screen "0 · בית")

- Header: the name "Pathways" and an **"הוספת חברה"** button.
- Title **"לאן מתקשרים?"**, a search field, and the list of all companies, sorted by Hebrew name.
- Each row: the company's icon, its name, and either its number (if it has one) or "N מספרים" (if it has several).
- Search filters as the user types, matching `name` or `nameEn`, ignoring case and extra spaces. Client-side filtering is fine for the MVP.
- At the bottom: "לא מצאתם את החברה? **הוסיפו אותה בעצמכם**" → `/new`. A small "אודות" link → `/about`.

**Acceptance criteria**

- [ ] Typing part of a Hebrew or English name filters the list immediately.
- [ ] No results shows a Hebrew message with an "add company" link.
- [ ] Loading and error states are shown (not a blank screen).

### 5.2 Choose a number — `/c/:companyId` (screen "0.5 · בחירת מספר")

- The company's icon and name, the title **"לאיזה מספר?"**, and one card per number: its label and its number.
- At the bottom: **"הוספת מספר לחברה"** → `/c/:companyId/new-number`.
- Companies with a single number skip this screen.

**Acceptance criteria**

- [ ] Tapping a card opens that number's menu.
- [ ] A company with one number goes straight to its menu, and back from there returns home.

### 5.3 Menu (keypad) — `/c/:companyId/:lineId[?path=…]` (screens "1 · מסך חברה" and "2 · שלב בתפריט")

One full screen per menu level. Only what this level needs is on screen.

- **Header** (section 6.1): back arrow, company name with `label · number`, and on deeper levels an X that returns to the top of this number's menu.
- **Where you are:** at the top level, the title is **"תפריט ראשי"**. On deeper levels, a small line shows the keys pressed so far ("הקשתם 2 · 4" as lilac key chips), and the title is the label of the option you came from (e.g. "כרטיסי אשראי").
- **Search field** (section 5.5) on every level.
- **Keypad** (section 6.1): a phone-style 3×4 grid. Keys that have an option show the digit and label. Keys without an option are dashed, faded and not tappable. Options that end the path show a small phone icon. `agent` options are ink-filled.
- Tapping a key with `after: "submenu"` opens the next level. Tapping a key with `end` or `agent` opens the result screen.
- On deeper levels, an outline button **"לחייג עד כאן (2 · 4)"** dials the number plus the keys so far.
- If this number's menu is empty, show the empty-menu screen (5.9) instead.

**Acceptance criteria**

- [ ] The keypad is always laid out `1 2 3 / 4 5 6 / 7 8 9 / * 0 #`, left to right, even in RTL.
- [ ] Every level has its own URL, and the back arrow and browser back both go up one level.
- [ ] Keys work with touch, mouse and keyboard (they are real `<button>`s with labels like "מקש 2, כרטיסי אשראי").
- [ ] Long labels wrap to at most 2 lines and then end with "…". The full label is in the button's accessible name.

### 5.4 Result — `?path=` ending on an `end`/`agent` option (screen "3 · המסלול שלך")

- Title **"זה המסלול שלך"**.
- **Path card** (path color): "מחייגים **\*1234** ואז מקישים", then the keys in large digits with arrows (`2 ← 1`), then one row per key with its label.
- **Notes:** every `note` along the path, in order, each in a gray note box (e.g. "בדרך יבקשו להקיש מספר תעודת זהות ואחריו #").
- **Last updated:** "עודכן לפני 3 ימים" from the number's `updatedAt` (use `Intl.RelativeTimeFormat("he")`).
- **"חיוג עם המסלול"** main button (tap-to-dial, section 5.6).
- **"העתקת המסלול"** copies text like `*1234 ואז 2, 1` to the clipboard and shows a short "הועתק" confirmation.
- **"משהו לא נכון? עריכה"** → the editor at this level.
- A small line under it: "המידע מגיע ממשתמשים ועשוי להשתנות." with a link to `/about`.

**Acceptance criteria**

- [ ] A shared result link opens this screen directly.
- [ ] Notes from every level of the path are shown, in order.
- [ ] Copy works on iPhone and Android browsers.

### 5.5 Search inside a company (screen "S1 · חיפוש בתפריט")

- Typing in the search field on any menu level replaces the keypad with results. Clearing the field (X) brings the keypad back.
- Searches option **labels** (not notes) across **all of the company's numbers**, at every depth.
- Results are grouped by number, each group under a heading with the number's label and number. **The current number comes first**, tagged "המספר הנוכחי".
- Each result shows its label (matching text in bold with a lilac highlight), its path as lilac key chips (`2 ← 1`), and the menu it's in (e.g. "שוק ההון › פקודות").
- Tapping a result opens the result screen, or the menu level if the option has a submenu.
- At the bottom: "לא מה שחיפשתם?" with a link back to the keypad.
- Matching lives in `src/lib/search.ts`: case-insensitive, ignores extra spaces and Hebrew final letters (ך/כ, ם/מ, ן/נ, ף/פ, ץ/צ) and niqqud, matches any part of a word.

**Acceptance criteria**

- [ ] A match under another number appears under that number's heading.
- [ ] No results shows a Hebrew message and the link back to the keypad.
- [ ] Unit tests for `search.ts`, including final letters.

### 5.6 Tap-to-dial

A pure function in `src/lib/dial.ts`:

```ts
buildDialLink(phoneNumber: string, path: string[]): string
```

- Returns a `tel:` link: the phone number, then **two** pauses (`,,`), then the keys with one pause (`,`) between each.
  - Example: `buildDialLink("*2401", ["2", "4", "1"])` → `tel:*2401,,2,4,1`
  - Keep the pause counts as named constants so they're easy to change.
- Remove `-` and spaces from the phone number.
- `#` must be URL-encoded as `%23`.
- **The path is always also shown as text**, so it can be dialed by hand if the phone ignores the pauses.

**Acceptance criteria**

- [ ] Unit tests cover star numbers, numbers with dashes, an empty path, and paths containing `*` and `#`.
- [ ] Tested on a real iPhone and a real Android phone with a star number.

### 5.7 Add company — `/new` (screens "A1 · חברה חדשה" and "A2 · מספר חדש")

Two steps, one question per screen ("שלב 1 מתוך 2").

- **A1 · "איך קוראים לחברה?":** Hebrew name (required), English name (optional, typed left to right), and an icon from the fixed set of 8 (בנק, ביטוח, בריאות, חשמל, סלולר, אינטרנט, מים, אחר). **"המשך"**.
  - **Duplicate check while typing:** if a company with a similar name exists, show a notice ("כבר יש חברה בשם X. לפתוח אותה?") that links to it. It doesn't block continuing.
- **A2 · "מה המספר?":** phone number (required, typed left to right) and what it's for (label, required, e.g. "לקוחות פרטיים"). A note says more numbers can be added later. **"המשך לבניית התפריט"**.
  - If the phone number already belongs to another company, show a notice linking to it.
- Finishing creates the company with `version: 1`, one line with an empty tree, and `lastEditedBy`, then opens the editor for that number.

**Acceptance criteria**

- [ ] Validation errors are shown in Hebrew next to the fields.
- [ ] Going back from A2 to A1 keeps what was typed.
- [ ] After finishing, the user is in the editor for the new number.

### 5.8 Add a number — `/c/:companyId/new-number` (screen "A2")

- The same A2 screen, showing the company's icon and name at the top, without "שלב 2 מתוך 2".
- Saving adds a line to the company (through `saveCompany`) and opens the editor for it.

**Acceptance criteria**

- [ ] The same number can't be added twice to one company.
- [ ] The company can't go past `MAX_LINES_PER_COMPANY`.

### 5.9 Empty menu (screen "P1 · עוד אין תפריט")

Shown instead of the keypad when a number's `tree` is empty.

- Title **"עוד אין כאן תפריט"** and a short explanation.
- **"מיפוי התפריט"** (main) → the editor for this number. **"חיוג ל־\*1235"** (outline) → dials the number with no path.

### 5.10 Not found (screen "P2 · החברה לא נמצאה")

For an unknown company or number id.

- Title **"לא מצאנו את החברה"**, a short explanation that the link may be old or wrong, **"חיפוש חברה"** (main) → `/`, and **"הוספת חברה"** (outline) → `/new`.

### 5.11 Menu editor — `/c/:companyId/:lineId/edit[?path=…]` (screens "E1", "E2", "E3")

Editing uses the **same keypad** as browsing, so editors see the menu exactly as callers will.

**E1 · Keypad in edit mode**

- Header: X (cancel), "עריכת תפריט", and `company · number label`.
- A short hint: "לוחצים על מקש כדי לערוך, או על מקש ריק כדי להוסיף". The title is the level's name, as in browsing.
- **Used key** → opens E2 for that option. **Empty key** (dashed, with +) → opens E2 to add a new option on that key.
- Keys changed since opening get an ink border and a "שונה" tag.
- Bottom bar: unsaved-change count ("שינוי אחד שלא נשמר") and **"שמירה"** (main).
- All edits happen on a **local copy** until שמירה. Moving between levels inside the editor keeps unsaved changes.
- Leaving with unsaved changes asks first.

**E2 · Edit one option (bottom sheet)**

- The key badge and "מקש N", with **"שינוי מקש"** to move the option to a free key on this level.
- **"מה שומעים בתפריט?"**: the label (required).
- **"הערה"** (optional).
- **"מה קורה אחרי שלוחצים?"**: one three-way choice, **"תפריט נוסף"** / **"נגמר כאן"** / **"מגיעים לנציג"** (`submenu` / `end` / `agent`).
- When "תפריט נוסף" is selected: a row **"עריכת התפריט של מקש N"** with its option count, which opens E1 one level down.
- **"מחיקת האפשרות"** and **"סיום"** (closes the sheet, back to E1).

**E3 · Confirm delete (dialog)**

- Shown when an option that has options under it is deleted, or switched from "תפריט נוסף" to "נגמר כאן" or "מגיעים לנציג".
- Says how many options will be deleted ("4 האפשרויות שמתחתיו, וכל מה שמתחתיהן") and that nothing is deleted until שמירה.
- **"כן, למחוק"** (danger) and **"ביטול"** (outline).

**Editing company details**

- The editor's header has a menu with "עריכת פרטי החברה" (reuses the A1 form) and "עריכת פרטי המספר" (reuses the A2 form). Both save through `saveCompany`.

**Saving**

- All saves (company details, numbers, menus) go through one function, `saveCompany` in `src/firebase/`. It writes the company with `version + 1`, `updatedAt`, the changed line's `updatedAt`, and `lastEditedBy`.
- **Last save wins.** The MVP does **not** check whether someone else saved in the meantime (section 10). Don't build a conflict check now.
- **No wiping:** a number whose saved menu has options can't be saved with an empty menu.
- Validate all of section 4.3 before saving. Show errors on the key that has the problem, and don't save until they're fixed.

**Acceptance criteria**

- [ ] Adding an option is: tap an empty key → type a label → choose what happens after → סיום → שמירה.
- [ ] Switching a submenu to "נגמר כאן" or "מגיעים לנציג" asks first (E3), and cancelling keeps everything.
- [ ] Unsaved changes survive moving between levels, and are gone after cancel.
- [ ] A menu with options can't be saved as empty.
- [ ] The editor works well on a phone screen.

### 5.12 About — `/about`

A short page in Hebrew covering three things:

- What Pathways is, and that the menus are added by users, so they may be out of date or wrong.
- That anyone can edit, with no account.
- Privacy: the app uses an anonymous ID (Firebase Anonymous Authentication) to record who edited what. No name, email or phone number is collected.

---

## 6. Design rules, Hebrew and RTL

The screens are designed on the Pathways design canvas: https://claude.ai/artifact/5UQ6s4bhGkFn9MtCuRu8iK. When a detail isn't written here, match the canvas.

### 6.1 Design tokens

Define these once, as CSS variables in a single file (e.g. `src/styles/tokens.css`) using the project's existing styling approach, and use only these values in components. Never type a hex color, font size or radius directly in a component.

**Font:** Rubik (Google Fonts), weights 400, 500, 700, 800.

**Colors** (each has one job):

| Token                                  | Value                 | Used for                                                            |
| -------------------------------------- | --------------------- | ------------------------------------------------------------------- |
| `--color-ink`                          | `#121212`             | Text, keypad digits, main buttons, the key badge in the editor      |
| `--color-page`                         | `#FFFFFF`             | Page background                                                     |
| `--color-surface`                      | `#F2F2F2`             | Keys, search field, cards, notes                                    |
| `--color-text-secondary`               | `#5C5C5C`             | All secondary text (the only gray text color)                       |
| `--color-line`                         | `#D6D6D6`             | Borders, dividers, dashed empty keys, faded digits on unused keys   |
| `--color-path`                         | `#ECBFFF`             | Lilac. Only as a fill, for the uses listed under "Lilac rule" below |
| `--color-danger` / `--color-danger-bg` | `#B42318` / `#FDECEA` | Delete actions and their icon background                            |
| `--color-notice-bg`                    | `#FFF4D6`             | Notices such as "a company with this name already exists"           |

**Lilac rule: lilac means "your path".** Use `--color-path` only for these, always as a fill with ink (`--color-ink`) text or icons on top:

1. The path card on the result screen.
2. Key chips that show a path: the "הקשתם" chips on a menu step, and the path chips in search results.
3. The matching words in search results (a lilac highlight behind the bold text, e.g. a `<mark>`).
4. Company icon tiles: on Home, on Choose a number, and the selected icon in the add-company icon picker (unselected ones stay surface gray).
5. The focus ring around a focused text field or search field (a 4 px lilac ring outside the 1.5 px ink border).

Never use lilac for text, icon lines, borders or buttons: it's too light to read on white. The agent key and the main buttons stay ink.

**Text sizes:**

| Size / weight | Used for                                              |
| ------------- | ----------------------------------------------------- |
| 72 / 800      | Path digits on the result screen                      |
| 36 / 800      | Screen title (one per screen)                         |
| 30 / 700      | Keypad digit                                          |
| 22 / 800      | Sheet and dialog titles                               |
| 17 / 400–700  | List items, buttons, input text                       |
| 14 / 400–500  | Secondary text, field labels, header subtitles, notes |
| 13 / 400–700  | Key labels, small tags                                |

**Spacing:** only 4, 8, 12, 16, 24 px. Screen padding: 12 top, 20 sides and bottom. Gap between blocks on a screen: 16. Keypad gap: 12.

**Corners:** 8 (chips), 14 (fields, notes), 20 (keys, cards), 28 (bottom sheets, dialogs), full pill (buttons, search field).

**Buttons:** all 56 px tall, pill-shaped. Main (ink fill, white text; at most one per screen), outline (1.5 px ink border), delete (danger fill), and text link (underlined). Every tap target is at least 44 × 44 px.

**Keypad keys:** 96 px tall, in a 3-column grid laid out like a phone (`1 2 3 / 4 5 6 / 7 8 9 / * 0 #`, always left-to-right, even in RTL). A used key has the surface color, the digit, and a label of up to 2 lines. An unused key has a dashed line-color border and a faded digit. A key whose path ends gets a small phone icon in its corner. A key that reaches a person is ink-filled with white text.

**Screen header:** back arrow on the right, title and subtitle in the center (subtitle: `label · number`), close or empty space on the left.

### 6.2 Hebrew and RTL

RTL is handled in the project's existing styling. When building any component:

- The app root has `dir="rtl"` and `lang="he"`.
- Use **logical** CSS properties/classes (start/end, `margin-inline-start`, `padding-inline-end`, etc.), not left/right.
- Path arrows must point the reading direction for RTL (use `←` in the displayed path, e.g. `2 ← 4 ← 1`, or flip the icon). Pick one approach and use it everywhere.
- **Phone numbers and keys are LTR content inside RTL text.** Wrap them in an element with `dir="ltr"` (or `<bdi>`) so `*2401` and `1-800-…` don't get scrambled.
- Dates and times: format with `Intl.DateTimeFormat("he-IL", { timeZone: "Asia/Jerusalem", ... })`.
- All text comes from `src/strings/he.ts`.

---

## 7. Open editing and Firebase security

There is no visible login, but the app must not let anyone wipe data.

### 7.1 Auth

- On app start, sign in with **Firebase Anonymous Authentication** if the user isn't signed in. This happens silently.
- Store the anonymous `uid` as `lastEditedBy` on every save.

### 7.2 Firestore security rules (`firestore.rules`)

Write rules that enforce at least:

- **Read:** anyone can read `companies`.
- **Write:** only signed-in requests (`request.auth != null`, which includes anonymous users).
- **Companies:**
  - Create: `version == 1`, `lines` is a non-empty list, `icon` is one of the 8 allowed values.
  - Update: `version` must increase, and `lines` can't get shorter (numbers can't be removed from the app).
  - `lastEditedBy == request.auth.uid` on create and update.
  - Delete: **not allowed** (admins delete through the Firebase console).
  - Basic field checks: `name` is a non-empty string within `COMPANY_NAME_MAX`; `lines` has at most `MAX_LINES_PER_COMPANY` items.

Firestore rules can't check inside nested lists, so "a menu can't be emptied" and the tree limits are enforced in the client (section 4.3), with backups (7.4) as the safety net.

Test the rules by hand against the development Firebase project (try each allowed and blocked write once). No emulator.

### 7.3 Abuse protection

- Turn on **Firebase App Check** (reCAPTCHA Enterprise or v3 for web) and enforce it for Firestore, so only the real app can write.
- Keep client-side validation (section 4.3) as the first line of defense. Rules are the backstop.

### 7.4 Backups (setup, not code)

Until in-app edit history exists, backups are how bad edits get undone:

- Turn on **Firestore point-in-time recovery** (lets an admin read data as it was at any moment in the last 7 days).
- Set up **scheduled Firestore backups** (e.g. daily, kept for a few weeks).
- Write a short note in the README on how to restore a single company from a backup.

---

## 8. Quality bar

- TypeScript `strict` mode; no `any` unless there's a written reason.
- Unit tests for everything in `src/lib/` (tree helpers, path encoding, search, dial links, validation).
- A manual rules check against the development Firebase project for section 7.2.
- Mobile-first: most people open this on a phone right before calling.
- Accessible: real `<button>`s and links, keyboard support, Hebrew `aria-label`s on icon-only buttons, text contrast at least 4.5:1.
- Every Firestore call has loading and error states.

---

## 9. Build order

Do these **one at a time**. Finish each step, with its acceptance criteria passing, before starting the next.

1. **Foundations** — Check the existing project setup. Add the types (4.1), `limits.ts` (4.3), design tokens and the Rubik font (6.1), `src/strings/he.ts`, Firebase init, silent anonymous sign-in, and `dir="rtl"` / `lang="he"` on the app root.
2. **Pure logic** — In `src/lib/`: tree helpers (find, path to a node, add/update/delete/move a node, all returning a new tree), path encoding (5.0), validation (4.3), search (5.5) and dial links (5.6). With unit tests.
3. **Development data** — A script that adds 2–3 clearly fake companies to the development Firebase project (names containing "דוגמה"), including one with several numbers and one with an empty menu.
4. **Shared components** — `ScreenHeader`, `Keypad`/`KeypadKey` (browse and edit modes), `PathTrail`, `PathCard`, buttons, `BottomSheet`, `Dialog`, all following 6.1.
5. **Menu and result** — Sections 5.3, 5.4 and 5.9.
6. **Choose a number and not found** — Sections 5.2 and 5.10.
7. **Home** — Section 5.1.
8. **Search** — Section 5.5.
9. **Add company and add number** — Sections 5.7 and 5.8.
10. **Menu editor** — Section 5.11.
11. **Security and backups** — Section 7.
12. **About and polish** — Section 5.12, empty/loading/error states, a pass on a real phone, and an accessibility check.

---

## 10. Later (not part of the MVP)

Listed so the design doesn't block them. Don't build these now.

- **Edit conflict check** — _decided against for the MVP; revisit when more people edit._ Today, if two people edit the same company at the same time, the last save silently replaces the other person's changes. The fix: the editor remembers the company's `version` when it opens; on save, a Firestore transaction checks that `version` hasn't changed. If it has, the save stops and a dialog explains that someone else updated the menu, lists what didn't save, and offers to reload. The dialog is already designed (screen "P3 · מישהו אחר עדכן" on the design canvas). The `version` field already exists, and all saves go through `saveCompany`, so this is a small change there plus a rules tweak (`version == resource.data.version + 1`).
- **Edit history and restore** — save a full snapshot of each version in `companies/{companyId}/revisions/{revisionId}` (version, short "what changed" summary, snapshot, author uid, date), a history page per company, and restoring an old version as a new version. History stays append-only. This plugs into `saveCompany` and the existing `version` field.
- **Full menu view** — the whole tree of one number on a single screen, as an indented list. Dropped from the MVP because search covers the main need.
- **Real company logos** — uploads (Firebase Storage), checking what gets uploaded, and the trademark question. The MVP uses the fixed icon set.
- **Most searched / recently viewed companies** above the A–Z list on Home.
- **"This is outdated" reports** and a "last verified by a person" date.
- **Deleting companies and numbers** from the app (today: Firebase console only).
- Accounts, trusted editors, voting on edits, reporting bad edits, moderation.
- English UI.
- A desktop layout.
- Marking options as "recorded information only" (no person, no action).
