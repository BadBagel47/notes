# Specification

The product as agreed with the user so far (planning sessions 2026-12-06 to 2026-12-15). Open questions are tracked in [BACKLOG.md](BACKLOG.md); decisions in [HANDOFF.md](../HANDOFF.md).

## 1. Goal

A Google Keep alternative without Google, so notes stay truly private. Keep's layout is the reference: simple, good-looking and functional, but it does not have to copy Keep.

- Platforms: Android (Pixel, Brave) and Mac. One installable web app (PWA) for both.
- Users: only the owner for now. Sharing notes with other people may come later, so the data model and encryption must allow it (per-note keys, see 5.2).

## 2. Principles

- **Privacy first.** Note content, titles, checklist items, links and labels never reach the server or any third party unencrypted. Every feature that sends data off the device is listed in 5.4 "What the server can see".
- **Offline first.** Notes live on the device and the app works without a connection. Sync happens in the background.
- **Never lose a note.** Undo for destructive actions, trash before permanent delete, recovery key and export from day one.

## 3. Design

Design sketch (Claude design canvas, private to the owner): https://claude.ai/artifact/6VmVU2kAmhfRW3QrAwxLdb

Views in the sketch: notes grid (mobile, light and dark), checklist note, reminder sheet, Mac notes view, settings, recovery key setup, notification with snooze, share to app.

- Look: light and calm, Inter, one blue accent (#2350C8), pastel note colours (yellow, blue, green, pink, plus white).
- Two-column card grid on mobile, masonry columns on Mac. Pinned notes on top, then the others.
- Bottom bar on mobile: new checklist, new note with reminder, archive, and a large "new note" button.
- Mac: sidebar with Notes, Reminders, Archive, Trash, and an "End-to-end encrypted · synced" status.
- Product text in English (project language).
- Not yet in the sketch: a text note with the formatting toolbar (set aside by the user).
- Built differently from the sketch: the mobile bottom bar has only "new checklist" and "new note" until reminders exist; the sidebar shows "Stored on this device" until sync exists.
- WEB.md basics apply from the start.

## 4. Features

### 4.1 Notes and checklists (first version)
- Text notes and checklists. A note can switch between text and checklist.
- Checklist items: drag to reorder, remove, "+ List item"; checked items collapse into "N checked items".
- Pin, colour, archive, delete.
- Delete moves to trash; trash is emptied automatically after 30 days.
- Archive and delete show an undo toast.

### 4.2 Text formatting
- Select text and format it from a toolbar: heading (two sizes), bold, italic, strikethrough, bullet list, numbered list, checklist, quote, link.
- Mobile: formatting row above the keyboard. Mac: small floating toolbar at the selection, plus shortcuts (⌘B, ⌘I).
- Markdown shortcuts also work while typing (`#`, `**`, `- [ ]` …).
- Stored as Markdown, so export stays readable in other apps. Tables and code blocks can wait.

### 4.3 Links
- Links in a note are clickable.
- The three most recent links show on the card as clickable rows (domain name), with "+ N more links" when there are more.

### 4.4 Sorting
- Note list: last edited (default), created, title A–Ö, reminder time, manual (drag).
- Checklist items: sort A–Ö.
- Alphabetical sorting uses Swedish collation (`Intl.Collator('sv')`): Å, Ä, Ö after Z.

### 4.5 Search
- Fast search on the device (the server cannot search encrypted data).

### 4.6 Theme
- Auto (follows the system, default), Light, Dark.

### 4.7 Reminders
- Date and time, quick picks (later today, tomorrow morning, next week).
- Repeat: never, daily, weekly (choose weekdays), monthly, yearly; ends never or on a date.
- Push notification on the device. The notification can show the note's title and first lines; the content is encrypted in transit and decrypted on the device just before it is shown. Setting to hide content.
- Snooze from the notification: 1 hour, tomorrow, done.
- Optional email reminders via Mailjet: title only, never the note itself (the email is readable by Mailjet and the mail provider). Off by default.
- Brave may need a setting turned on for push notifications; test early on both devices.

### 4.8 Share to app
- Android share menu → the app: save the shared link or text as a new note or add it to an existing one.

### 4.9 Security and data
- Account protected by a password; the encryption key is derived from it on the device.
- 12-word recovery key shown at setup; the user must confirm it is saved before continuing.
- Export all notes (JSON, plus Markdown files).
- Settings shows encryption status and the user's devices.

### 4.10 Import from Google Keep
- From a Google Takeout zip. Brings over text, checklist items, colour, pinned and archived state.
- Runs entirely on the device; notes are encrypted before anything is synced.
- Reminders are not in the Keep export (Keep reminders moved to Google Tasks in 2025); re-create them or import from Tasks later.
- Images and voice recordings are skipped in the first version; the import lists which notes had attachments.

### 4.11 Later
- Sharing notes with others, images and attachments, labels, app lock (PIN or fingerprint), import of reminders from Google Tasks, tables and code blocks.

## 5. Technical proposal

Proposals, not decisions. Anything that shapes the product is asked as a question in the backlog first.

### 5.1 App
- PWA: installable on Android and Mac, works offline, share target on Android (later).
- Built with Svelte 5, Vite and TypeScript. Text editor: Tiptap 3 with its Markdown extension. Card previews: markdown-it with HTML disabled.
- Local storage in IndexedDB; settings (theme, sort) in localStorage. Both are only used for the app's own function, so no cookie consent is needed.
- The Inter font is bundled with the app, not loaded from Google Fonts.
- Address: notes.trythis.one (decided 2026-12-15). Hosting and address set up via the shared infrastructure owner (trythis-infra); Cloudflare is the user's preferred provider.

### 5.2 Encryption
- Key derivation from the password on the device (Argon2id, or PBKDF2 via Web Crypto as fallback). A separate value derived from the password is used to log in, so the server never learns the encryption key.
- Each note encrypted with AES-GCM under its own key, wrapped by the account key. Per-note keys make future sharing possible.
- Recovery key (12 words) can unwrap the account key.

### 5.3 Sync
- Server stores encrypted notes with version numbers. Devices send changes and fetch newer ones.
- Conflicts (same note changed offline on two devices): keep both versions rather than lose one.

### 5.4 What the server can see
- Encrypted note blobs, their sizes and change times, the number of notes.
- Reminder times (needed so the server can send the notification on time) but not what the reminder is about.
- Push subscription for each device.
- If email reminders are on: the email address and the note title (sent to Mailjet).

### 5.5 Reminders
- A scheduled server job sends Web Push at the right time. The payload is encrypted with the account key; the app's service worker decrypts it on the device before showing the notification.
- Recurring reminders: the next occurrence is calculated after each one fires.
