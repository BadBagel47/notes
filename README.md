# notes

A private, Keep-style notes app for Android and Mac. Notes, checklists and reminders, end-to-end encrypted and synced between your own devices. The server only ever stores data it cannot read.

**Status:** first version. Notes are stored only on the device you write them on; account, encryption and sync come next.

Open the app: https://badbagel47.github.io/notes/

## What it will do

- Text notes with a formatting toolbar (headings, bold, lists, links), stored as Markdown
- Checklists with drag to reorder and collapsible checked items
- Reminders, including recurring ones, with snooze straight from the notification
- Pin, colour, archive, trash with undo
- Sorting that follows Swedish alphabetical order (Å, Ä, Ö last)
- Fast search on your own device
- Light, dark or automatic theme
- Share links and text from Android straight into a note
- Recovery key and full export from day one
- Import from Google Keep (via Google Takeout)

## How it works

An installable web app (PWA) that works offline. Everything is encrypted on your device with a key derived from your password before it is synced, so the server never sees your notes. If you lose both your password and your recovery key, your notes cannot be recovered.

See [docs/SPEC.md](docs/SPEC.md) for the full specification.

## Development

```
npm install
npm run dev      # local server
npm test         # unit tests
npm run check    # type check
npm run build    # production build in dist/
```
