# Backlog

IDs: B- bug, F- feature, D- planning/design, one shared series. Priority: High, Medium, Low. Details for features are in [SPEC.md](SPEC.md).

## Proposed runs

Prioritised for: a working app on one device as soon as possible, then encryption and sync, then reminders.

- **A** – strong model, high level – App skeleton and notes on one device – waiting for answers
  - F-001 – Installable web app that works offline, with the WEB.md basics
  - F-002 – Text notes and checklists: create, edit, pin, colour
  - F-003 – Archive, trash that empties after 30 days, and undo
  - F-004 – Sorting, including Swedish A–Ö order
  - F-005 – Theme: Auto (default), Light, Dark
  - F-006 – Fast search on the device
  - F-007 – The three latest links clickable on the card
  - Question: base design or own design (D-002). Recommendation: own design, following the design sketch.
  - Question: where the app is hosted and its address (D-003). Recommendation: Cloudflare, arranged with trythis-infra.
- **B** – strong model, high level – Text formatting – builds on A
  - F-008 – Formatting toolbar and Markdown shortcuts, stored as Markdown
- **C** – strong model, high level – Account, encryption and recovery – builds on A – waiting for answers
  - F-009 – Account with password, end-to-end encryption, 12-word recovery key
  - F-011 – Export all notes
  - Question: sign-in model (D-004). Recommendation: password-based account where the encryption key never leaves the device, plus the recovery key.
- **D** – strong model, high level – Sync between devices – builds on C
  - F-010 – Encrypted sync between Android and Mac, keeping both versions on conflict
- **E** – strong model, high level – Reminders – builds on D
  - F-012 – Reminders with push notifications, including recurring
  - F-013 – Note content in the notification, decrypted on the device
  - F-014 – Snooze from the notification
- **F** – standard model, medium level – Share and import – builds on A
  - F-015 – Share to the app from Android
  - F-017 – Import from Google Keep
- **G** – standard model, medium level – Email reminders – builds on E
  - F-016 – Email reminders via Mailjet, title only
  - D-006 – Legal check for email reminders (GDPR, Mailjet as processor)

Parked: D-005 (app name), D-007 (text note in the design sketch), F-018 to F-022 (later features)

## Open

| ID | Priority | Status | Item |
|---|---|---|---|
| D-002 | High | Open | Choose base design or own design (WEB.md point 9). The design sketch is a proposal for an own design. |
| D-003 | High | Open | Hosting, address and backend. Ask trythis-infra (shared Cloudflare account and domains). |
| D-004 | High | Open | Sign-in model with end-to-end encryption: what the user types on a new device, and what happens with a forgotten password. |
| F-001 | High | In progress (2026-12-15, Claude chat session) | Installable PWA, works offline, IndexedDB storage, WEB.md basics. |
| F-002 | High | In progress (2026-12-15, Claude chat session) | Text notes and checklists: create, edit, delete, pin, colour, switch between text and checklist, drag to reorder items, collapsible checked items. |
| F-003 | High | In progress (2026-12-15, Claude chat session) | Archive, trash with automatic emptying after 30 days, undo toast. |
| F-004 | High | In progress (2026-12-15, Claude chat session) | Sorting: last edited (default), created, title A–Ö, reminder time, manual. Checklist items A–Ö. Swedish collation (Å, Ä, Ö last). |
| F-005 | Medium | In progress (2026-12-15, Claude chat session) | Theme: Auto (default), Light, Dark. |
| F-006 | High | In progress (2026-12-15, Claude chat session) | Fast local search. |
| F-007 | Medium | In progress (2026-12-15, Claude chat session) | The three most recent links in a note shown clickable on the card. |
| F-008 | Medium | In progress (2026-12-15, Claude chat session) | Select text and format it from a toolbar (heading, bold, italic, strikethrough, lists, checklist, quote, link); Markdown shortcuts; stored as Markdown. |
| F-009 | High | Open | Account, end-to-end encryption, 12-word recovery key shown at setup. |
| F-010 | High | Open | Encrypted sync between devices; keep both versions on conflict. |
| F-011 | High | Open | Export all notes (JSON and Markdown). |
| F-012 | High | Open | Reminders with push notifications, including recurring (daily, weekly with weekdays, monthly, yearly). |
| F-013 | Medium | Open | Notification shows the note's title and first lines, decrypted on the device; setting to hide content. |
| F-014 | Medium | Open | Snooze from the notification: 1 hour, tomorrow, done. |
| F-015 | Medium | Open | Share to the app from Android: new note or add to an existing one. |
| F-016 | Low | Open | Email reminders via Mailjet, title only, off by default. |
| F-017 | Medium | Open | Import from Google Keep via Takeout, on the device. Attachments skipped and listed. |
| D-006 | Medium | Open | Legal check before email reminders: the email address and note titles are processed by Mailjet (GDPR). Push services also receive encrypted payloads. |
| D-005 | Low | Parked | App name. |
| D-007 | Low | Parked | Add a text note with the formatting toolbar to the design sketch. |
| F-018 | Low | Parked | Sharing notes with other people (the encryption design must allow it from the start). |
| F-019 | Low | Parked | Images and attachments. |
| F-020 | Low | Parked | Labels. |
| F-021 | Low | Parked | App lock with PIN or fingerprint. |
| F-022 | Low | Parked | Import reminders from Google Tasks. |

## Done

| ID | Done | Item |
|---|---|---|
| D-001 | 2026-12-06 | Design sketch: notes grid (light and dark), checklist, reminder, Mac view, settings, recovery key, notification with snooze, share to app. |
