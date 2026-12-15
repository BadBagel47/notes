import { deleteNote, loadNotes, requestPersistence, saveNote } from './db';
import { newId } from './convert';
import { noteUrls, updateLinks } from './links';
import { TRASH_DAYS, type Note, type NoteColor, type NoteKind, type Settings, type View } from './types';

const DAY = 24 * 60 * 60 * 1000;
const SETTINGS_KEY = 'notes.settings';

function readSettings(): Settings {
  const fallback: Settings = { theme: 'auto', sort: 'edited' };
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') };
  } catch {
    return fallback;
  }
}

export interface Toast {
  id: number;
  message: string;
  actionLabel?: string;
  action?: () => void;
}

class Store {
  notes = $state<Note[]>([]);
  loaded = $state(false);
  settings = $state<Settings>(readSettings());
  toast = $state<Toast | null>(null);
  query = $state('');
  #toastTimer: ReturnType<typeof setTimeout> | undefined;
  #saveTimers = new Map<string, ReturnType<typeof setTimeout>>();

  async load() {
    const all = await loadNotes();
    const cutoff = Date.now() - TRASH_DAYS * DAY;
    const expired = all.filter((n) => n.trashedAt !== null && n.trashedAt < cutoff);
    await Promise.all(expired.map((n) => deleteNote(n.id)));
    this.notes = all.filter((n) => !expired.includes(n));
    this.loaded = true;
    requestPersistence().catch(() => {});
  }

  get(id: string): Note | undefined {
    return this.notes.find((n) => n.id === id);
  }

  inView(view: View): Note[] {
    switch (view) {
      case 'archive':
        return this.notes.filter((n) => n.archived && n.trashedAt === null);
      case 'trash':
        return this.notes.filter((n) => n.trashedAt !== null);
      default:
        return this.notes.filter((n) => !n.archived && n.trashedAt === null);
    }
  }

  saveSettings(patch: Partial<Settings>) {
    Object.assign(this.settings, patch);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify($state.snapshot(this.settings)));
  }

  create(kind: NoteKind): Note {
    const now = Date.now();
    const minOrder = Math.min(0, ...this.notes.map((n) => n.order));
    const note: Note = {
      id: newId(),
      kind,
      title: '',
      body: '',
      items: kind === 'list' ? [{ id: newId(), text: '', checked: false }] : [],
      color: 'default',
      pinned: false,
      archived: false,
      trashedAt: null,
      createdAt: now,
      updatedAt: now,
      order: minOrder - 1,
      links: [],
    };
    this.notes.push(note);
    // Not saved until it has content; see discardIfEmpty.
    return this.get(note.id)!;
  }

  /** Changes content and marks the note as edited. Saves shortly after the last change. */
  edit(id: string, patch: Partial<Pick<Note, 'title' | 'body' | 'items' | 'kind'>>) {
    const note = this.get(id);
    if (!note) return;
    Object.assign(note, patch);
    note.updatedAt = Date.now();
    note.links = updateLinks(note.links, noteUrls(note), note.updatedAt);
    this.#queueSave(note);
  }

  /** Changes state (pin, colour, archive …) without counting as an edit of the text. */
  #set(id: string, patch: Partial<Note>) {
    const note = this.get(id);
    if (!note) return;
    Object.assign(note, patch);
    this.#saveNow(note);
  }

  togglePin(id: string) {
    const note = this.get(id);
    if (note) this.#set(id, { pinned: !note.pinned, archived: false });
  }

  setColor(id: string, color: NoteColor) {
    this.#set(id, { color });
  }

  archive(id: string) {
    const pinned = this.get(id)?.pinned ?? false;
    this.#set(id, { archived: true, pinned: false });
    this.showToast('Note archived', 'Undo', () => this.#set(id, { archived: false, pinned }));
  }

  unarchive(id: string) {
    this.#set(id, { archived: false });
    this.showToast('Note moved to Notes', 'Undo', () => this.#set(id, { archived: true }));
  }

  trash(id: string) {
    const note = this.get(id);
    if (!note) return;
    const before = { pinned: note.pinned, archived: note.archived };
    this.#set(id, { trashedAt: Date.now(), pinned: false });
    this.showToast('Note moved to trash', 'Undo', () => this.#set(id, { trashedAt: null, ...before }));
  }

  restore(id: string) {
    this.#set(id, { trashedAt: null });
    this.showToast('Note restored', 'Undo', () => this.#set(id, { trashedAt: Date.now() }));
  }

  async deleteForever(id: string) {
    this.notes = this.notes.filter((n) => n.id !== id);
    await deleteNote(id);
  }

  async emptyTrash() {
    const ids = this.inView('trash').map((n) => n.id);
    this.notes = this.notes.filter((n) => !ids.includes(n.id));
    await Promise.all(ids.map((id) => deleteNote(id)));
  }

  duplicate(id: string): Note | undefined {
    const source = this.get(id);
    if (!source) return;
    const now = Date.now();
    const copy: Note = {
      ...$state.snapshot(source),
      id: newId(),
      items: source.items.map((i) => ({ ...i, id: newId() })),
      pinned: false,
      createdAt: now,
      updatedAt: now,
      order: source.order - 0.5,
      links: source.links.map((l) => ({ ...l, addedAt: now })),
    };
    this.notes.push(copy);
    this.#saveNow(copy);
    return this.get(copy.id);
  }

  /** New manual order for the notes in one section (pinned or others). */
  reorder(ids: string[]) {
    ids.forEach((id, index) => {
      const note = this.get(id);
      if (note && note.order !== index) this.#set(id, { order: index });
    });
  }

  isEmpty(note: Note): boolean {
    return !note.title.trim() && !note.body.trim() && note.items.every((i) => !i.text.trim());
  }

  /** A new note closed without content is removed instead of saved. */
  async discardIfEmpty(id: string) {
    const note = this.get(id);
    if (!note || !this.isEmpty(note)) return;
    this.#saveTimers.delete(id);
    await this.deleteForever(id);
  }

  /** Writes any pending changes for a note at once (e.g. when the editor closes). */
  flush(id: string) {
    const timer = this.#saveTimers.get(id);
    if (!timer) return;
    clearTimeout(timer);
    this.#saveTimers.delete(id);
    const note = this.get(id);
    if (note && !this.isEmpty(note)) this.#saveNow(note);
  }

  flushAll() {
    for (const id of [...this.#saveTimers.keys()]) this.flush(id);
  }

  #queueSave(note: Note) {
    clearTimeout(this.#saveTimers.get(note.id));
    this.#saveTimers.set(
      note.id,
      setTimeout(() => {
        this.#saveTimers.delete(note.id);
        if (!this.isEmpty(note)) this.#saveNow(note);
      }, 400),
    );
  }

  #saveNow(note: Note) {
    saveNote($state.snapshot(note)).catch((err) => {
      console.error(err);
      this.showToast('Could not save the note on this device');
    });
  }

  showToast(message: string, actionLabel?: string, action?: () => void) {
    clearTimeout(this.#toastTimer);
    this.toast = { id: Date.now(), message, actionLabel, action };
    this.#toastTimer = setTimeout(() => (this.toast = null), 6000);
  }

  dismissToast() {
    clearTimeout(this.#toastTimer);
    this.toast = null;
  }
}

export const store = new Store();

// Save pending edits if the app is closed or hidden mid-edit.
addEventListener('pagehide', () => store.flushAll());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') store.flushAll();
});
