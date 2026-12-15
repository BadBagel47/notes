# HANDOFF

- Rules version: 1.17
- Inventory: 2026-12-15
- Project language: English (product text and README)
- Publishing method: GitHub Pages via the Actions workflow `.github/workflows/deploy.yml` on every push to main: https://badbagel47.github.io/notes/ (moves to notes.trythis.one on Cloudflare with sync, see D-003)

## Current state

First version published (2026-12-15): notes and checklists on one device, with archive, trash and undo, sorting (Swedish A–Ö), search, themes, links on cards and a formatting toolbar. Notes are stored only on the device (IndexedDB); there is no account, sync or encryption yet.

Stack: Svelte 5 + Vite + TypeScript, Tiptap 3 with @tiptap/markdown for the text editor, markdown-it for card previews, SortableJS for drag, idb for IndexedDB, vite-plugin-pwa (Workbox) for offline use. Unit tests: `npm test`; type check: `npm run check`.

## Next steps

1. The user tries the app on the Pixel and the Mac.
2. Answer D-004 (sign-in) and get trythis-infra's answer on D-003 (hosting for sync).
3. Run account, encryption and sync (F-009, F-011, F-010).

## Decisions

- 2026-12-06: Own Keep-style app instead of an existing alternative; no Google services.
- 2026-12-06: First priorities are text notes, checklists, reminders (including recurring) and an archive besides delete.
- 2026-12-06: Single user for now; sharing may come later and must be possible.
- 2026-12-06: Included from the start: undo and auto-emptying trash, share to the app, snooze from the notification, fast local search, recovery key and export.
- 2026-12-06: Swedish sort order, dark mode with Auto as default, the three latest links clickable on the card.
- 2026-12-06: Markdown support, with a formatting toolbar so the user never has to type Markdown.
- 2026-12-06: Import from Google Keep is wanted.
- 2026-12-06: App name and the text-note design sketch are set aside for now.
- 2026-12-15: Own design following the design sketch, not the shared base design (D-002, Q1).
- 2026-12-15: Published on GitHub Pages until sync needs Cloudflare (Q2).
- 2026-12-15: The app's address will be notes.trythis.one once it moves off GitHub Pages; set up through trythis-infra (D-003).
- 2026-12-15: Order of work: notes on one device first, then account, encryption and sync together, then reminders, then share and Keep import, email reminders last.

## One-time actions

- Done: Dependabot security updates, secret scanning and push protection are on (checked 2026-12-15).
- Pending (2026-12-15): turn on GitHub Pages with "GitHub Actions" as source (the agent cannot do it through the API). The first deploy failed only because Pages was off; re-run the workflow afterwards.
- Pending: CodeQL default setup is not configured. The repo now has code; the user is asked to turn it on.

## Limitations (2026-12-15)

- The agent can push to main (including workflow files) and read repo settings and Actions runs through the REST API, but cannot read Dependabot alert settings or change Pages settings (403).

## Documentation map

- [docs/SPEC.md](docs/SPEC.md) – product specification and technical proposal
- [docs/BACKLOG.md](docs/BACKLOG.md) – backlog and proposed runs
