## Prompt: Local-First Job Search Tracker (React + Vite + IndexedDB)

Build a local-first job search tracker as a single-page React app. It should support the whole search: saving jobs, applying, following up, interviewing, receiving offers, negotiating, and learning from rejections. All data persists in the browser via IndexedDB (`idb` library). No backend, no auth, no network calls.

**Build in phases. Complete and verify each phase before starting the next. Ask me before adding anything not listed here.**

---

### Tech stack
- React 18+ (functional components, hooks), Vite, Tailwind CSS
- `idb` for IndexedDB, `@dnd-kit/core` + `@dnd-kit/sortable` for drag-and-drop (not react-beautiful-dnd, which is deprecated)
- `date-fns` for dates, `recharts` for charts (Phase 3 only)
- Responsive for laptop and tablet. Keyboard-accessible, including keyboard drag-and-drop.

### Folder structure
`src/db/` (schema, migrations, queries), `src/components/`, `src/hooks/`, `src/utils/`, `src/types` (JSDoc or TypeScript).

---

## Phase 1: Core Kanban (MVP)

**Pipeline columns:**
Wishlist → Applied → Screening → Interview → Offer → Closed

Closed has a required `outcome`: Rejected, Ghosted, Withdrawn, Declined Offer, or Accepted. Show Closed as a collapsible column with outcome badges.

**Job card fields:**

| Field | Notes |
|---|---|
| Company, Role | Required |
| Job URL | Clickable, opens in a new tab with `rel="noopener noreferrer"` |
| Source | Dropdown: LinkedIn, Referral, Company site, Recruiter, Job board, Other |
| Location | **Free-text input (not a dropdown).** Accepts one or more places, separated by commas, semicolons, or slashes, e.g. "Bengaluru, Pune, Hyderabad" or "Remote (India)" or "Remote, London". Placeholder text shows these examples. Optional, max 300 characters. |
| Work mode | Optional, secondary to Location. Small selector: Remote / Hybrid / Onsite / Not specified (default). Lets me filter by mode without having to type it in Location. |
| Salary range + currency | Free text or min/max + currency (₹, $, €, £) |
| Resume used | Dropdown of previously used names, with the option to add new ones |
| Date saved | Auto-set on creation |
| Date applied | Auto-set when the card first enters Applied (editable). Empty for Wishlist. |
| Job description | Large textarea for pasting the full JD, since postings get taken down |
| Notes | Free text |
| Priority | High / Medium / Low |
| Fit score | 1-5 stars |
| Next action + due date | Set in the inspector; drives the Today Queue |
| Completed actions | Append-only `{text, due, completedAt}` log when a next action is ticked off; undoable |
| Checklist | resume tailored, cover letter, referral, follow-up, thank-you |
| Offer | base, bonus, equity, benefits, joining date, decision deadline, in writing, negotiation notes, per-criterion scores |
| Rejection | stage reached, feedback, lesson learned |
| Archived / statusAtClose | Archive flag for the Trash view; stage the card was in when closed, so the funnel stays accurate |
| Status + outcome | Status maps to column |

**Card display:** company, role, priority dot, resume tag, location (first location + "+N more" chip) or Remote badge, "Xd in stage" (and "Xd since applied" when applicable), job link icon, and a next-action badge (Phase 2).

**Behavior:**
- Drag between columns, with a smooth drop animation and a left-border accent per status.
- Add/edit in a slide-over form. Validate required fields, URL format, and that date applied is not before date saved.
- Delete with confirmation.
- Column headers show card counts. Each column scrolls independently.
- Search by company, role, location, or notes. Filter by source, priority, resume, work mode, and location.
- Sort within a column by newest, oldest, priority, or fit score.
- Every change persists to IndexedDB immediately, with a visible "Saved" indicator.
- Light/dark mode toggle, remembered across sessions.

**Location handling:**
- Store Location as the raw text I typed, and also derive a `locations: string[]` array by splitting on `,` `;` `/` and trimming whitespace. Never discard my original text.
- If any location token contains "remote" (case-insensitive), show a "Remote" badge on the card automatically, even if the work mode is not set.
- Card display: show the first location, plus a "+N more" chip when there are several. The full list appears on hover/tap and in the detail view.
- Search matches against the full location text.
- Add a Location filter that offers the unique cities from all saved jobs as autocomplete suggestions, plus a "Remote only" toggle.
- As I type in the Location field, suggest previously used cities (a datalist or autocomplete), but always allow typing something new.
- No validation beyond the length limit, since location formats vary widely.

**Data safety:**
- Version the IndexedDB schema and write migrations from the start.
- Call `navigator.storage.persist()` and show a notice if the browser denies it.
- Export all data as JSON. Import with schema validation and a choice of Merge or Replace. Never silently overwrite.
- Treat Location as an optional string on import and rebuild the `locations` array from it, so older backups still work.
- Prompt for a backup export if none has been done in 14 days.

---

## Phase 2: Support for every stage

**Stage history.** Log every status change as `{jobId, from, to, timestamp}`. Show it as a timeline in the card detail view. This feeds the analytics in Phase 3.

**Next action + reminders.**
- Each card has a "Next action" text and due date.
- Show an Overdue / Due today / Upcoming section at the top of the board.
- Suggested defaults: follow up 7 days after applying, send a thank-you within 24 hours of an interview, and offer to mark as Ghosted after 21 days of silence. The user must confirm all status changes, and the app never changes status automatically.
- Optional browser notifications via the Notification API, off by default.

**Contacts.** Per job: name, role (recruiter / hiring manager / referrer / interviewer), email, LinkedIn URL, and last-contacted date. Add a "Contacted today" button.

**Interview log.** Per job, a list of rounds with: date/time, type (phone, technical, system design, behavioral, onsite, HR), interviewers, prep notes, questions asked, how it went (1-5), and follow-up sent (checkbox). Include an "Add to calendar" button that downloads an `.ics` file.

**Application checklist.** Per card: resume tailored, cover letter sent, referral requested, follow-up sent, thank-you sent.

**Reusable templates.** Store and copy text snippets with placeholders such as `{company}`, `{role}`, and `{contact}`. Seed with: follow-up email, thank-you note, referral request, withdrawal, and offer acceptance/decline.

**Offer tracking.** On Offer cards, capture base, bonus, equity, benefits, joining date, and decision deadline. Add a side-by-side comparison view for 2-4 offers with user-adjustable weighted criteria (compensation, growth, flexibility, team, stability). Include a negotiation notes field and an "offer received in writing" checkbox.

**Rejection learning.** When moving a card to Closed → Rejected, prompt (skippable) for the stage reached, any feedback, and a lesson learned.

---

## Phase 3: Insights & polish

**Dashboard tab:**
- Funnel: Saved → Applied → Screening → Interview → Offer, with conversion % at each step
- Applications per week vs. a user-set weekly goal
- Response rate by source and by resume version (so I can see which resume actually works)
- Response rate by location and by remote vs. on-site (so I can see which type of role gets more replies)
- Average days in each stage
- Rejection reasons and stages where I drop off most
- Streak or progress indicator for weekly goals

**Other:**
- Resume manager: optionally attach the PDF as a Blob in IndexedDB and link it to cards.
- Duplicate detection when adding the same company + role (warn, don't block).
- Archive instead of delete for Closed cards, with a Trash view and restore.
- Bulk actions: multi-select to move, tag, or archive.
- Keyboard shortcuts: `N` new job, `/` search, `Esc` close panel.
- Empty states with guidance, plus a "Load sample data" option for first-time users (include sample jobs with multiple locations and a remote role).
- Weekly review modal each Monday: what moved, what's stale, and the top 3 priorities.

---

## UI/UX
- Clean and minimal, in the spirit of Linear or Trello. Consistent spacing, subtle shadows, readable contrast in both themes.
- Stale cards (no change in 14+ days outside Wishlist/Closed) get a subtle visual hint.
- Never block the UI on database writes, and handle errors with a visible toast instead of failing silently.

## Acceptance criteria (Phase 1)
- [x] Reloading the page keeps all data
- [x] Dragging a card changes its status and survives reload
- [x] Required-field validation prevents saving incomplete cards
- [x] Location accepts multiple places as free text; the card shows the first plus "+N more", and a "Remote" badge appears when "remote" is typed
- [x] Searching and filtering by location works
- [x] Export, then import into a fresh browser profile, restores everything
- [x] Works at 768px width and in both themes
- [x] No console errors

Finish by giving me the run commands and a short README covering the schema and how to back up my data.

---

## Status: built and deployed

Implementation: [`job-tracker-v2/`](job-tracker-v2/) — README there covers run commands, the v4 schema and backups.

Live: **https://job-tracker-v2-sandy.vercel.app**

All three phases are implemented. Deliberate changes and additions beyond this prompt, recorded so the spec matches the app:

### Layout (own design, not the reference)
The board is a **workbench**, not a dashboard of stat cards:
- **Today** — task-led short list: Queue (overdue first, then soonest, then undated), what has gone quiet, a weekly bar chart, pipeline counts in one row.
- **Workbench** — a **stage spine** on the left filters the kanban; the card inspector is a **persistent right-hand panel** instead of a modal, so contacts/interviews/offers/history open without leaving the board. A scroll rail with ‹ › and "6 stages" makes every column reachable.
- **All jobs** — dense table with inline stage selects, salary, source chips, quiet-since badges.
- **Insights** — funnel, response rates by source/resume/location, remote vs on-site, average days in stage, rejections, lessons learned.

Palette is plum/cream with coral, mint, amber and lilac accents.

### Queue semantics (changed after review)
- Actions are **logged, not deleted**: completing appends `{text, due, completedAt}` to `job.completedActions`, shown in the inspector, with an **Undo** that restores text *and* due date.
- **Undated** next actions now appear in the Queue ("no date"); previously they were invisible.
- **Overdue** sorts by lateness and shows "· Nd late"; the header reports truncation ("2 overdue · 6 of 9").
- **Gone quiet** is gated at the 14-day threshold it always claimed, so a job added today no longer appears.

### Other corrections
- Today's suggestion chips are real buttons: "Review N overdue follow-ups" opens the overdue job, "N applications gone quiet" opens the stalest, "Check response rate by source" jumps to Insights.
- Clicking a Queue or Gone-quiet row opens the Workbench inspector for that job (it used to set state that no visible panel consumed).
- Keyboard shortcuts are `N` new job, `/` search, `Esc` close. There is **no** ⌘K global search — that was in the reference, not here.
- Weekly review opens on Mondays only, at most once per 7 days.
- An **AI copilot is out of scope**; the app is rule-based and local-only. Never claim AI features that are not wired to a provider.

### Known gaps
- Export/import covers jobs, history, contacts, interviews, templates, settings and resumes — but **not** `completedActions` undo history beyond what sits on each job record.
- The Today queue shows at most 6 actions; there is no "show all" yet.

