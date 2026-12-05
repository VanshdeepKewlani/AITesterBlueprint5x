# JobPilot — Job Search Tracker (local-first)

Built from [`../Prompt_JobTracker_v2.md`](../Prompt_JobTracker_v2.md) — **all three phases** (Core Kanban MVP, Support for every stage, Insights & polish).

React 19 + Vite + Tailwind v4 + `idb` (IndexedDB) + `@dnd-kit/core`. No backend, no auth, no network calls.

## The layout idea

Three working modes, one dense tool — not a marketing dashboard:

- **Today** — a task-led short list. Your queue (overdue first), what has gone quiet, a compact weekly bar chart, and the pipeline as one row of counts. No hero banner, no stat-card grid: the first thing on screen is work to do.
- **Workbench** — the merged board. A **stage spine** on the left turns the kanban into a filterable queue; the board scrolls horizontally; a **persistent inspector** on the right shows contacts, interviews, offers, templates and stage history *without leaving the board*. Drag between columns as before.
- **All jobs** — a dense sortable table with inline stage selects, salary, source chips and quiet-since badges.
- **Insights** — funnel, response rates by source/resume/location, remote vs on-site, average days in stage, rejections and drop-off.

Colour is a plum/cream palette with coral, mint, amber and lilac accents — deliberately its own, not a re-skin of any reference app.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
npm run preview  # serve the production build
```

## What Phase 1 covers

- **Board:** Wishlist → Applied → Screening → Interview → Offer → Closed. Closed is collapsible, requires an outcome (Rejected / Ghosted / Withdrawn / Declined Offer / Accepted) and shows outcome badges.
- **Cards:** company, role, priority dot, resume tag, first location + `+N more` chip, automatic **Remote** badge, `Xd in stage` / `Xd since applied`, job link icon, stale hint at 14+ days.
- **Drag and drop** between columns (pointer, and keyboard via dnd-kit's KeyboardSensor), with a left-border accent per status and a drop overlay.
- **Slide-over form** with validation: required company/role, `http(s)` URL format, date applied not before date saved, outcome required for Closed, 300-char location cap.
- **Location handling:** stored verbatim as `location` and derived into `locations: string[]` (split on `,` `;` `/`). Any token containing "remote" sets the Remote badge. Autocomplete from previously used cities; never blocks a new value.
- **Search** across company/role/location/notes; **filters** for source, priority, resume, work mode, location and Remote-only; **per-column sort** by newest/oldest/priority/fit.
- **Data safety:** versioned IndexedDB schema with migrations, `navigator.storage.persist()` with a visible notice when denied, JSON export, import with validation + Merge/Replace choice, and a 14-day backup reminder.
- Light/dark theme remembered across sessions, toast errors, "Saved" indicator, `N` new job / `/` search shortcuts.

## What Phase 3 adds

- **Insights tab** (Board / Insights toggle):
  - Funnel Saved → Applied → Screening → Interview → Offer with per-step and overall conversion.
  - Applications per week for the last 8 weeks against a **user-set weekly goal**, plus an activity streak.
  - Response rate by **source**, by **resume version**, by **location**, and **remote vs on-site**.
  - Average days in each stage, rejection reasons, the stage you drop off most, and stale applications (14+ days).
  - Lessons-learned list pulled from rejection notes.
- **Resume manager**: attach PDFs (max 8 MB) as Blobs in IndexedDB, open them in a new tab, remove them. Attached names feed the resume dropdown on cards.
- **Duplicate detection**: adding the same company + role warns with a link-free notice that names the existing card's stage. It never blocks saving.
- **Archive instead of delete**: closing a card archives it. The **Trash** view lists archived cards with restore and permanent delete.
- **Bulk actions**: hover a card to reveal its checkbox, then move every selected card to a stage, archive them, or clear the selection.
- **Sample data**: the empty state offers "load sample data" — 8 jobs with multiple locations, remote roles, an offer with scores, and two closed cards.
- **Weekly review modal**: opens on Mondays (once per 7 days) with what moved, what is stale, and the top 3 priorities by score.
- Keyboard shortcuts remain `N` new job, `/` search, `Esc` close.

**Backups are now complete**: export writes `jobs`, `history`, `contacts`, `interviews`, `templates`, `settings` and `resumes` (PDFs as data URLs). Import restores all of them with Merge or Replace.

## What Phase 2 adds

Click any card to open the **detail drawer**:

- **Next action + due date** per card. The board shows an Overdue / Due today / Upcoming strip. Suggestions are offered, never applied:
  - follow up 7 days after applying,
  - thank-you within 24 hours of an interview (only if the checklist box is unticked),
  - an offer to mark as **Ghosted** after 21 days of silence. You confirm; the app never changes status on its own.
- **Stage history timeline** — every status change is stored as `{jobId, from, to, timestamp}` and shown newest-first.
- **Contacts** per job: name, role (recruiter / hiring manager / referrer / interviewer), email, LinkedIn, last-contacted, plus a **Contacted today** button and name autocomplete from previous contacts.
- **Interview log** per job: date/time, type, interviewers, prep notes, questions asked, 1–5 rating, follow-up-sent checkbox, and **Download .ics** (RFC 5545, 1-hour event with a 30-minute alarm).
- **Application checklist**: resume tailored, cover letter sent, referral requested, follow-up sent, thank-you sent.
- **Reusable templates** seeded with follow-up, thank-you, referral request, withdrawal, and offer accept / decline. `{company}`, `{role}` and `{contact}` are substituted, then copied to the clipboard.
- **Offer tracking** on Offer cards: base, bonus, equity, benefits, joining date, decision deadline, negotiation notes, "offer received in writing". The **Compare offers** view scores 2–4 offers side by side with user-adjustable weights (compensation 30, growth 25, flexibility 20, team 15, stability 10 by default); scores are normalised so the best offer reads 100%.
- **Rejection learning**: closing a card as Rejected (from a drag *or* the drawer) prompts for stage reached, feedback and lesson learned. Skippable.

## Schema

Database `job-tracker-v2`, version **4**.

| Store | Key | Indexes | Purpose |
|---|---|---|---|
| `jobs` | `id` | `status`, `dateSaved`, `source` | One row per application |
| `history` | `id` | `jobId`, `timestamp` | `{jobId, from, to, timestamp}` per status change |
| `contacts` | `id` | `jobId` | Recruiter / hiring manager / referrer / interviewer |
| `interviews` | `id` | `jobId`, `datetime` | Interview rounds |
| `templates` | `id` | — | Seeded message templates |
| `settings` | `key` | — | Offer weights, weekly goal, last weekly review |
| `resumes` | `id` | `name` | PDF Blobs |
| `meta` | `key` | — | `lastBackupAt` |

Migrations run in the `upgrade` callback keyed on `oldVersion`, so future versions add stores/indexes without wiping data. A v2 database upgrades through v3 to v4 in place — jobs and history survive. A second open tab that blocks an upgrade logs a warning instead of failing silently.

### Job record

| Field | Type | Notes |
|---|---|---|
| `id` | string | UUID |
| `company`, `role` | string | Required |
| `url` | string | Empty or `http(s)` |
| `source` | enum | LinkedIn, Referral, Company site, Recruiter, Job board, Other |
| `location` | string | Raw text as typed, max 300 chars |
| `locations` | string[] | Derived, rebuilt on every save and on import |
| `workMode` | enum | Remote, Hybrid, Onsite, Not specified |
| `salary`, `currency` | string, enum | `₹ $ € £` |
| `resume` | string | Free text, suggested from prior values |
| `dateSaved` | ISO string | Auto on creation |
| `dateApplied` | ISO string | Auto when the card first leaves Wishlist; editable |
| `stageEnteredAt` | ISO string | Reset on every status change — drives "Xd in stage" |
| `description`, `notes` | string | Free text |
| `priority` | enum | High, Medium, Low |
| `fitScore` | 1–5 \| 0 | 0 = unset |
| `status` | enum | Matches the column |
| `outcome` | enum \| '' | Required when `status === 'Closed'` |
| `nextAction`, `nextActionDue` | string, ISO | Reminder per card |
| `checklist` | object | `resumeTailored`, `coverLetterSent`, `referralRequested`, `followUpSent`, `thankYouSent` |
| `offer` | object \| null | `base`, `bonus`, `equity`, `benefits`, `joiningDate`, `decisionDeadline`, `inWriting`, `negotiationNotes`, `scores` |
| `rejection` | object \| null | `stageReached`, `feedback`, `lesson`, `asked` |
| `archived`, `archivedAt` | boolean, ISO | Archive flag (Trash view) |
| `statusAtClose` | enum \| '' | Stage the card was in when closed — drives funnel accuracy |

## Backing up your data

Everything lives in this browser's IndexedDB. There is no server copy — clearing site data deletes it.

1. **Export** (toolbar) downloads `job-tracker-backup-YYYY-MM-DD.json` containing `{app, schemaVersion, exportedAt, jobs}`. Do this before switching browsers, clearing site data, or changing devices.
2. **Import** opens a dialog that parses and validates the file *before* writing anything:
   - **Merge** keeps existing jobs; imported jobs with the same `id` overwrite theirs.
   - **Replace everything** clears jobs and history first — export first.
   - Rows missing `company` or `role` are reported and skipped, not silently dropped.
   - Imported jobs are normalised, so older backups that only have `location` (no `locations`) still work — the array is rebuilt from the string.
3. The app reminds you if no export has happened in 14 days, and warns when the browser refuses persistent storage.

To move to a fresh browser profile: export here, open the app there, Import → Replace.

**Note:** the export covers every store — `jobs` (with each job's checklist, offer and rejection data), `history`, `contacts`, `interviews`, `templates`, `settings`, and `resumes` (PDFs encoded as data URLs). Import restores all of them.

## Keyboard

| Key | Action |
|---|---|
| `N` | New job |
| `/` | Focus search |
| `Esc` | Close the slide-over / dialog |
| `Tab` then arrows | dnd-kit keyboard drag: focus a card, `Space` to lift, arrows to move, `Space` to drop |

## Layout

```
src/
├── App.jsx                 data wiring, view switch, dialogs, shortcuts
├── db/index.js             schema, migrations, queries, enums, location helpers
├── hooks/
│   ├── useJobs.js          load/save/move/delete + export/import + Saved indicator
│   └── usePreferences.js   theme, toasts, navigator.storage.persist()
├── components/
│   ├── AppStrip.jsx        compact top bar: views, name, notifications, tools
│   ├── Focus.jsx           "Today" — queue, gone quiet, weekly, pipeline row
│   ├── Momentum.jsx        compact weekly bar chart
│   ├── Workbench.jsx       tri-pane board: stage spine + columns + inspector
│   ├── StageSpine.jsx      stage filter/counts rail
│   ├── Column.jsx          droppable column, per-column sort, count
│   ├── JobCard.jsx         draggable card with salary/remote/stale chips
│   ├── JobDetail.jsx       the inspector panel: next action, checklist, contacts,
│   │                       interviews, templates, stage history, rejection notes
│   ├── Applications.jsx    dense table with inline stage selects
│   ├── Dashboard.jsx       funnel, weekly goal, response rates, rejections
│   ├── FilterBar.jsx       search + source/priority/resume/work-mode/location
│   ├── NotificationsPanel.jsx  due tasks, upcoming interviews, stale cards
│   ├── ResumeManager.jsx   PDF blobs in IndexedDB
│   ├── TrashView.jsx       archived cards, restore / delete
│   ├── WeeklyReview.jsx    Monday what-moved / stale / top 3
│   ├── OfferComparison.jsx weighted 2–4 offer comparison
│   ├── ImportDialog.jsx    validate → Merge/Replace
│   ├── ConfirmDialog.jsx   delete confirmation
│   └── Toasts.jsx          error/success toasts
└── utils/
    ├── dates.js            day math, date input helpers, URL validation
    ├── overview.js         greeting, stats, momentum, copilot suggestions
    ├── reminders.js        suggestion rules + bucket splitting
    ├── analytics.js        funnel, rates, streaks, drop-off, priorities
    ├── sampleData.js       the 8 demo jobs
    ├── ics.js              RFC 5545 calendar generation
    └── text.js             template placeholder fill + clipboard
```

Sibling `../job-tracker/` is the previous single-file version and is untouched — this v2 lives in its own folder.
