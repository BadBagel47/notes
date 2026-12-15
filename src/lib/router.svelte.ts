import type { View } from './types';

const VIEWS: View[] = ['notes', 'archive', 'trash', 'settings'];

function parse(hash: string): { view: View; noteId: string | null } {
  const [first, second] = hash.replace(/^#\/?/, '').split('/');
  const view = VIEWS.includes(first as View) ? (first as View) : 'notes';
  return { view, noteId: view !== 'settings' && second ? decodeURIComponent(second) : null };
}

class Router {
  view = $state<View>('notes');
  noteId = $state<string | null>(null);

  constructor() {
    this.#sync();
    addEventListener('hashchange', () => this.#sync());
  }

  #sync() {
    const { view, noteId } = parse(location.hash);
    this.view = view;
    this.noteId = noteId;
  }

  go(view: View) {
    location.hash = `#/${view}`;
  }

  openNote(id: string, view: View = this.view) {
    location.hash = `#/${view === 'settings' ? 'notes' : view}/${encodeURIComponent(id)}`;
  }

  /** Closes the open note; uses the back button's history entry when there is one. */
  closeNote() {
    if (history.state?.notesOpened) history.back();
    else location.hash = `#/${this.view}`;
  }
}

export const router = new Router();

// Mark history entries created by opening a note, so closing can go back instead of adding a new entry.
addEventListener('hashchange', () => {
  if (router.noteId && !history.state?.notesOpened) history.replaceState({ notesOpened: true }, '');
});
