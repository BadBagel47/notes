# Backlog

IDs: B- bug, F- feature, D- planning/design, one shared series. Priority: High, Medium, Low. Details for features are in [SPEC.md](SPEC.md).

## Proposed runs

Prioritised for: encryption and sync next, then reminders.

- **A** – strong model, high level – Account, encryption and recovery – waiting for answers
  - F-009 – Account with password, end-to-end encryption, 12-word recovery key
  - F-011 – Export all notes
  - Question: sign-in model (D-004). Recommendation: password-based account where the encryption key never leaves the device, plus the recovery key.
- **B** – strong model, high level – Sync between devices – builds on A – waiting for answers
  - F-010 – Encrypted sync between Android and Mac, keeping both versions on conflict
  - Question: hosting and backend (D-003); the address is decided: notes.trythis.one. Recommendation: Cloudflare Worker with a D1 database, arranged with trythis-infra.
- **C** – strong model, high level – Reminders – builds on B
  - F-012 – Reminders with push notifications, including recurring, and sorting notes by reminder time
  - F-013 – Note content in the notification, decrypted on the device
  - F-014 – Snooze from the notification
- **D** – standard model, medium level – Share and import – builds on A
  - F-015 – Share to the app from Android
  - F-017 – Import from Google Keep
- **E** – standard model, medium level – Email reminders – builds on C
  - F-016 – Email reminders via Mailjet, title only
  - D-006 – Legal check for email reminders (GDPR, Mailjet as processor)

Parked: D-005 (app name), D-007 (text note in the design sketch), F-018 to F-022 (later features)

## Open

| ID | Priority | Status | Item |
|---|---|---|---|
| D-003 | High | Open | Hosting and backend for sync. Address decided 2026-12-15: notes.trythis.one. Ask trythis-infra (shared Cloudflare account and domains). Until then the app is published on GitHub Pages. |
| D-004 | High | Open | Sign-in model with end-to-end encryption: what the user types on a new device, and what happens with a forgotten password. |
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
| D-008 | Low | Open | `npm audit` reports moderate issues in build-only tools (glob and minimatch inside the PWA plugin's Workbox build). Nothing reaches the published app; update when the plugin updates. |

## Done

| ID | Done | Item |
|---|---|---|
| D-002 | 2026-12-15 | Own design following the design sketch (not the shared base design). |
| F-001 | 2026-12-15 | Installable web app that works offline; notes stored in IndexedDB; WEB.md basics; published on GitHub Pages. |
| F-002 | 2026-12-15 | Text notes and checklists: create, edit, pin, colour, switch between text and checklist, drag to reorder items, collapsible checked items, make a copy. |
| F-003 | 2026-12-15 | Archive, trash emptied after 30 days, undo toast, delete forever and empty trash with confirmation. |
| F-004 | 2026-12-15 | Sorting: last edited, created, title A–Ö (Swedish order), manual drag. Checklist items A–Ö. Sorting by reminder time comes with F-012. |
| F-005 | 2026-12-15 | Theme: Auto (default), Light, Dark. |
| F-006 | 2026-12-15 | Search on the device across title, text and checklist items. |
| F-007 | 2026-12-15 | The three newest links shown clickable on the card, with "+ N more links". |
| F-008 | 2026-12-15 | Formatting toolbar (floating at the selection on computers, above the keyboard on phones), Markdown shortcuts, stored as Markdown. |
| D-001 | 2026-12-06 | Design sketch: notes grid (light and dark), checklist, reminder, Mac view, settings, recovery key, notification with snooze, share to app. |
