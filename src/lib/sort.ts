import type { ChecklistItem, Note, SortMode } from './types';

/** Swedish alphabetical order: Å, Ä, Ö come after Z; numbers compare by value. */
export const collator = new Intl.Collator('sv', { sensitivity: 'base', numeric: true });

/** Plain text of a markdown line, for sorting and search. */
export function stripMarkdown(md: string): string {
  return md
    .replace(/^\s{0,3}(#{1,6}\s+|>\s?|[-*+]\s+\[[ xX]\]\s+|[-*+]\s+|\d+[.)]\s+)/gm, '')
    .replace(/(\*\*|__|~~|\*|_|`)/g, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1');
}

/** The text a note is sorted by when sorting by title: its title, or else its first line. */
export function sortTitle(note: Note): string {
  if (note.title.trim()) return note.title.trim();
  const first = note.kind === 'text' ? stripMarkdown(note.body).split('\n').find((l) => l.trim()) : note.items[0]?.text;
  return (first ?? '').trim();
}

export function sortNotes(notes: Note[], mode: SortMode): Note[] {
  const list = [...notes];
  switch (mode) {
    case 'edited':
      return list.sort((a, b) => b.updatedAt - a.updatedAt);
    case 'created':
      return list.sort((a, b) => b.createdAt - a.createdAt);
    case 'manual':
      return list.sort((a, b) => a.order - b.order || b.createdAt - a.createdAt);
    case 'title':
      return list.sort((a, b) => {
        const ta = sortTitle(a);
        const tb = sortTitle(b);
        // Notes without any text go last.
        if (!ta !== !tb) return ta ? -1 : 1;
        return collator.compare(ta, tb) || b.updatedAt - a.updatedAt;
      });
  }
}

/** Unchecked checklist items A–Ö; checked items keep their order. */
export function sortItems(items: ChecklistItem[]): ChecklistItem[] {
  const open = items.filter((i) => !i.checked).sort((a, b) => collator.compare(a.text.trim(), b.text.trim()));
  return [...open, ...items.filter((i) => i.checked)];
}
