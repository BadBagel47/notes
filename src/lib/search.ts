import { stripMarkdown } from './sort';
import type { Note } from './types';

function normalise(text: string): string {
  return text.toLocaleLowerCase('sv');
}

export function noteText(note: Note): string {
  const body = note.kind === 'text' ? stripMarkdown(note.body) : note.items.map((i) => i.text).join('\n');
  return `${note.title}\n${body}`;
}

/** True when every word of the query appears somewhere in the note. */
export function matches(note: Note, query: string): boolean {
  const words = normalise(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const text = normalise(noteText(note));
  return words.every((w) => text.includes(w));
}
