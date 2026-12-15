# HANDOFF

- Rules version: 1.17
- Inventory: 2026-12-15
- Project language: English (product text and README)
- Publishing method: not set up yet (see D-003)

## Current state

Planning is done; no code yet. The product is described in [docs/SPEC.md](docs/SPEC.md), the design sketch is linked from there, and the work is split into runs in [docs/BACKLOG.md](docs/BACKLOG.md).

## Next steps

1. Answer the open questions D-002 (design), D-003 (hosting) and D-004 (sign-in).
2. Run A: app skeleton and notes on one device.

## Decisions

- 2026-12-06: Own Keep-style app instead of an existing alternative; no Google services.
- 2026-12-06: First priorities are text notes, checklists, reminders (including recurring) and an archive besides delete.
- 2026-12-06: Single user for now; sharing may come later and must be possible.
- 2026-12-06: Included from the start: undo and auto-emptying trash, share to the app, snooze from the notification, fast local search, recovery key and export.
- 2026-12-06: Swedish sort order, dark mode with Auto as default, the three latest links clickable on the card.
- 2026-12-06: Markdown support, with a formatting toolbar so the user never has to type Markdown.
- 2026-12-06: Import from Google Keep is wanted.
- 2026-12-06: App name and the text-note design sketch are set aside for now.

## One-time actions

- Done: Dependabot security updates, secret scanning and push protection are on (checked 2026-12-15).
- Pending: CodeQL default setup is not configured. Turn it on once the repo has code (public repo).

## Limitations (2026-12-15)

- The agent can push to main and read repo settings through the REST API, but cannot read Dependabot alert settings (403).

## Documentation map

- [docs/SPEC.md](docs/SPEC.md) – product specification and technical proposal
- [docs/BACKLOG.md](docs/BACKLOG.md) – backlog and proposed runs
