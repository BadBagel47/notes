import { openDB, type IDBPDatabase } from 'idb';
import type { Note } from './types';

let dbPromise: Promise<IDBPDatabase> | null = null;

function db(): Promise<IDBPDatabase> {
  dbPromise ??= openDB('notes', 1, {
    upgrade(database) {
      database.createObjectStore('notes', { keyPath: 'id' });
    },
  });
  return dbPromise;
}

export async function loadNotes(): Promise<Note[]> {
  return (await db()).getAll('notes');
}

export async function saveNote(note: Note): Promise<void> {
  await (await db()).put('notes', note);
}

export async function deleteNote(id: string): Promise<void> {
  await (await db()).delete('notes', id);
}

/** Asks the browser not to clear stored notes when the device runs low on space. */
export async function requestPersistence(): Promise<boolean> {
  if (!navigator.storage?.persist) return false;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();
}

export async function isPersisted(): Promise<boolean> {
  return (await navigator.storage?.persisted?.()) ?? false;
}
