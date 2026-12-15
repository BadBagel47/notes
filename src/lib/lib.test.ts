import { describe, expect, it } from 'vitest';
import { extractUrls, latestLinks, linkLabel, updateLinks } from './links';
import { sortItems, sortNotes, stripMarkdown } from './sort';
import { matches } from './search';
import { itemsToMarkdown, markdownToItems, splitPastedLines } from './convert';
import { renderMarkdown } from './markdown';
import type { Note } from './types';

function note(partial: Partial<Note>): Note {
  return {
    id: partial.id ?? Math.random().toString(36),
    kind: 'text',
    title: '',
    body: '',
    items: [],
    color: 'default',
    pinned: false,
    archived: false,
    trashedAt: null,
    createdAt: 0,
    updatedAt: 0,
    order: 0,
    links: [],
    ...partial,
  };
}

describe('links', () => {
  it('finds links and drops trailing punctuation', () => {
    expect(extractUrls('See https://sj.se, and (https://example.com/a).')).toEqual(['https://sj.se', 'https://example.com/a']);
  });
  it('keeps balanced parentheses', () => {
    expect(extractUrls('https://en.wikipedia.org/wiki/Öland_(island)')).toEqual(['https://en.wikipedia.org/wiki/Öland_(island)']);
  });
  it('finds links in markdown link syntax', () => {
    expect(extractUrls('[Ferry](https://destinationoland.se/ferry)')).toEqual(['https://destinationoland.se/ferry']);
  });
  it('keeps when a link was first added and shows the newest first', () => {
    const first = updateLinks([], ['https://a.se'], 100);
    const second = updateLinks(first, ['https://a.se', 'https://b.se', 'https://c.se'], 200);
    expect(second.find((l) => l.url === 'https://a.se')!.addedAt).toBe(100);
    expect(latestLinks(second, 2).map((l) => l.url)).toEqual(['https://c.se', 'https://b.se']);
  });
  it('labels links by host', () => {
    expect(linkLabel('https://www.sj.se/')).toBe('sj.se');
  });
});

describe('sorting', () => {
  it('sorts titles in Swedish order', () => {
    const notes = ['Öl', 'Zebra', 'Äpple', 'apa', 'Ål', '10 saker', '2 saker'].map((title) => note({ title }));
    expect(sortNotes(notes, 'title').map((n) => n.title)).toEqual(['2 saker', '10 saker', 'apa', 'Zebra', 'Ål', 'Äpple', 'Öl']);
  });
  it('uses the first line when there is no title, and puts empty notes last', () => {
    const notes = [note({ id: 'empty' }), note({ id: 'b', body: '# Banan' }), note({ id: 'a', title: 'Apa' })];
    expect(sortNotes(notes, 'title').map((n) => n.id)).toEqual(['a', 'b', 'empty']);
  });
  it('sorts by last edited and manual order', () => {
    const notes = [note({ id: 'a', updatedAt: 1, order: 2 }), note({ id: 'b', updatedAt: 3, order: 1 })];
    expect(sortNotes(notes, 'edited').map((n) => n.id)).toEqual(['b', 'a']);
    expect(sortNotes(notes, 'manual').map((n) => n.id)).toEqual(['b', 'a']);
  });
  it('sorts open checklist items A–Ö and keeps checked items last', () => {
    const items = [
      { id: '1', text: 'Ägg', checked: false },
      { id: '2', text: 'bröd', checked: true },
      { id: '3', text: 'Ost', checked: false },
      { id: '4', text: 'Banan', checked: false },
    ];
    expect(sortItems(items).map((i) => i.text)).toEqual(['Banan', 'Ost', 'Ägg', 'bröd']);
  });
  it('strips markdown for sorting and search', () => {
    expect(stripMarkdown('## **Hej** [länk](https://a.se)')).toBe('Hej länk');
  });
});

describe('search', () => {
  it('matches all words, ignoring case, including å ä ö', () => {
    const n = note({ title: 'Resa till Öland', body: 'Färja eller **tåg**?' });
    expect(matches(n, 'öland TÅG')).toBe(true);
    expect(matches(n, 'öland buss')).toBe(false);
  });
  it('searches checklist items', () => {
    expect(matches(note({ kind: 'list', items: [{ id: '1', text: 'Havremjölk', checked: false }] }), 'mjölk')).toBe(true);
  });
});

describe('converting between text and checklist', () => {
  it('turns markdown lines into items and keeps checked state', () => {
    const items = markdownToItems('# Handla\n- [x] Bröd\n- Mjölk\n\n1. Ost');
    expect(items.map((i) => [i.text, i.checked])).toEqual([
      ['Handla', false],
      ['Bröd', true],
      ['Mjölk', false],
      ['Ost', false],
    ]);
  });
  it('turns items into a markdown task list and back', () => {
    const md = itemsToMarkdown([
      { id: '1', text: 'Bröd', checked: true },
      { id: '2', text: '#1 prio', checked: false },
    ]);
    expect(md).toBe('- [x] Bröd\n- [ ] \\#1 prio');
  });
  it('splits pasted lines', () => {
    expect(splitPastedLines('- Ägg\n\n* [ ] Ost\nMjölk')).toEqual(['Ägg', 'Ost', 'Mjölk']);
  });
});

describe('card markdown', () => {
  it('escapes HTML in notes', () => {
    expect(renderMarkdown('<img src=x onerror=alert(1)>')).not.toContain('<img');
  });
  it('renders task boxes and opens links in a new tab', () => {
    const html = renderMarkdown('- [x] Klart\n\nhttps://sj.se');
    expect(html).toContain('md-check is-checked');
    expect(html).toContain('target="_blank"');
  });
});
