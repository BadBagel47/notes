export type NoteKind = 'text' | 'list';
export type NoteColor = 'default' | 'yellow' | 'blue' | 'green' | 'pink';
export type SortMode = 'edited' | 'created' | 'title' | 'manual';
export type ThemePref = 'auto' | 'light' | 'dark';
export type View = 'notes' | 'archive' | 'trash' | 'settings';

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface NoteLink {
  url: string;
  /** When the link first appeared in the note; the newest links are shown on the card. */
  addedAt: number;
}

export interface Note {
  id: string;
  kind: NoteKind;
  title: string;
  /** Markdown, used when kind is 'text'. */
  body: string;
  /** Used when kind is 'list'. */
  items: ChecklistItem[];
  color: NoteColor;
  pinned: boolean;
  archived: boolean;
  /** Set when the note is in the trash; emptied after 30 days. */
  trashedAt: number | null;
  createdAt: number;
  updatedAt: number;
  /** Position for manual sorting; lower comes first. */
  order: number;
  links: NoteLink[];
}

export interface Settings {
  theme: ThemePref;
  sort: SortMode;
}

export const NOTE_COLORS: { id: NoteColor; label: string }[] = [
  { id: 'default', label: 'No colour' },
  { id: 'yellow', label: 'Yellow' },
  { id: 'blue', label: 'Blue' },
  { id: 'green', label: 'Green' },
  { id: 'pink', label: 'Pink' },
];

export const SORT_LABELS: Record<SortMode, string> = {
  edited: 'Last edited',
  created: 'Created',
  title: 'Title A–Ö',
  manual: 'Manual',
};

export const TRASH_DAYS = 30;
