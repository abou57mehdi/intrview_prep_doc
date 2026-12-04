import { openDB, type IDBPDatabase } from 'idb';

const DB_NAME = 'interview-docs';
const STORE = 'state';

let dbPromise: Promise<IDBPDatabase> | null = null;

function db(): Promise<IDBPDatabase> {
  dbPromise ??= openDB(DB_NAME, 1, {
    upgrade(d) {
      d.createObjectStore(STORE);
    },
  });
  return dbPromise;
}

export async function getState<T>(key: string): Promise<T | undefined> {
  return (await db()).get(STORE, key) as Promise<T | undefined>;
}

export async function setState(key: string, value: unknown): Promise<void> {
  await (await db()).put(STORE, value, key);
}

export const lastTabKey = 'lastTab';
export const scrollKey = (slug: string) => `scroll:${slug}`;

// Theme lives in localStorage so it can be applied synchronously on boot
// (no flash of the wrong theme).
export type Theme = 'light' | 'dark';

export function getTheme(): Theme {
  return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
}

export function setTheme(t: Theme): void {
  localStorage.setItem('theme', t);
}
