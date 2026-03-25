import type { ProblemProgress } from '../types';

const STORAGE_KEYS = {
  codeMap: 'cses-dp-arena:cpp-code-map',
  progressMap: 'cses-dp-arena:progress-map',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function readCodeMap() {
  return readStorage<Record<string, string>>(STORAGE_KEYS.codeMap, {});
}

export function saveCodeMap(codeMap: Record<string, string>) {
  writeStorage(STORAGE_KEYS.codeMap, codeMap);
}

export function readProgressMap() {
  return readStorage<Record<string, ProblemProgress>>(STORAGE_KEYS.progressMap, {});
}

export function saveProgressMap(progressMap: Record<string, ProblemProgress>) {
  writeStorage(STORAGE_KEYS.progressMap, progressMap);
}
