import type { Note, NoteLink } from './types';

const URL_RE = /\bhttps?:\/\/[^\s<>()\[\]"']+(?:\([^\s<>()]*\)[^\s<>()\[\]"']*)*/gi;
const TRAILING = /[.,;:!?'"»”’)]+$/;

/** All http(s) links in a piece of text, in the order they appear, without duplicates. */
export function extractUrls(text: string): string[] {
  const found: string[] = [];
  for (const match of text.matchAll(URL_RE)) {
    let url = match[0];
    // Keep a closing parenthesis only when the URL also opens one (e.g. Wikipedia links).
    while (TRAILING.test(url)) {
      const last = url[url.length - 1];
      if (last === ')' && (url.match(/\(/g)?.length ?? 0) >= (url.match(/\)/g)?.length ?? 0)) break;
      url = url.slice(0, -1);
    }
    if (!found.includes(url)) found.push(url);
  }
  return found;
}

/** All links in a note's title, text and checklist items. */
export function noteUrls(note: Pick<Note, 'title' | 'body' | 'items' | 'kind'>): string[] {
  const parts = [note.title];
  if (note.kind === 'text') parts.push(note.body);
  else for (const item of note.items) parts.push(item.text);
  return extractUrls(parts.join('\n'));
}

/**
 * Keeps the time each link was first added. Links that are new get `now`, with a tiny
 * offset so that of several links pasted at once, the last one counts as the newest.
 */
export function updateLinks(previous: NoteLink[], urls: string[], now: number): NoteLink[] {
  const known = new Map(previous.map((l) => [l.url, l.addedAt]));
  let offset = 0;
  return urls.map((url) => {
    const addedAt = known.get(url);
    if (addedAt !== undefined) return { url, addedAt };
    return { url, addedAt: now + offset++ };
  });
}

/** The newest links first. */
export function latestLinks(links: NoteLink[], count = 3): NoteLink[] {
  return [...links].sort((a, b) => b.addedAt - a.addedAt).slice(0, count);
}

/** A short label for a link: the host name without "www.". */
export function linkLabel(url: string): string {
  try {
    const u = new URL(url);
    const path = u.pathname === '/' ? '' : u.pathname;
    return u.hostname.replace(/^www\./, '') + path;
  } catch {
    return url;
  }
}
