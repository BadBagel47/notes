import type { ChecklistItem } from './types';

export function newId(): string {
  return crypto.randomUUID();
}

const TASK = /^\s*[-*+]\s+\[([ xX])\]\s+(.*)$/;
const BULLET = /^\s*(?:[-*+]|\d+[.)])\s+(.*)$/;
const HEADING = /^\s{0,3}#{1,6}\s+(.*)$/;
const QUOTE = /^\s{0,3}>\s?(.*)$/;

/** Turns a text note's markdown into checklist items, one per non-empty line. */
export function markdownToItems(md: string): ChecklistItem[] {
  const items: ChecklistItem[] = [];
  for (const raw of md.split('\n')) {
    let checked = false;
    let text = raw;
    const task = TASK.exec(raw);
    if (task) {
      checked = task[1].toLowerCase() === 'x';
      text = task[2];
    } else {
      text = BULLET.exec(raw)?.[1] ?? HEADING.exec(raw)?.[1] ?? QUOTE.exec(raw)?.[1] ?? raw;
    }
    text = text.replace(/(\*\*|__|~~)/g, '').trim();
    if (text) items.push({ id: newId(), text, checked });
  }
  return items;
}

function escapeLine(text: string): string {
  // Keep a line from being read as markdown syntax it was not meant to be.
  return text.replace(/^(\s*)([#>])/, '$1\\$2');
}

/** Turns checklist items into a markdown task list, keeping which items are checked. */
export function itemsToMarkdown(items: ChecklistItem[]): string {
  return items
    .filter((i) => i.text.trim())
    .map((i) => `- [${i.checked ? 'x' : ' '}] ${escapeLine(i.text.trim())}`)
    .join('\n');
}

/** Splits pasted text into lines for new checklist items. */
export function splitPastedLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => (TASK.exec(l)?.[2] ?? BULLET.exec(l)?.[1] ?? l).trim())
    .filter(Boolean);
}
