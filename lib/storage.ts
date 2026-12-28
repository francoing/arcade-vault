// lib/storage.ts — acceso tipado y a prueba de SSR a localStorage.
// Toda lectura/escritura pasa por aquí (guard de `typeof window` + try/catch),
// de modo que la UI sigue funcionando en SSR o en modo privado sin persistir.

import type { SavedScore, User } from "@/lib/types";

const USER_KEY = "av_user";
const SCORES_KEY = "av_scores";

function hasStorage(): boolean {
  return typeof window !== "undefined" && !!window.localStorage;
}

// ----- Sesión (av_user) -----

export function getUser(): User | null {
  if (!hasStorage()) return null;
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null") as User | null;
  } catch {
    return null;
  }
}

export function setUser(user: User): void {
  if (!hasStorage()) return;
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    /* ignorar: sin persistencia disponible */
  }
}

export function clearUser(): void {
  if (!hasStorage()) return;
  try {
    localStorage.removeItem(USER_KEY);
  } catch {
    /* ignorar */
  }
}

// ----- Puntuaciones guardadas (av_scores) -----

export function getScores(): SavedScore[] {
  if (!hasStorage()) return [];
  try {
    const all = JSON.parse(localStorage.getItem(SCORES_KEY) || "[]");
    return Array.isArray(all) ? (all as SavedScore[]) : [];
  } catch {
    return [];
  }
}

// Añade una marca sellando `at` con Date.now(), como en el prototipo.
export function addScore(entry: Omit<SavedScore, "at">): void {
  if (!hasStorage()) return;
  try {
    const all = getScores();
    all.push({ ...entry, at: Date.now() });
    localStorage.setItem(SCORES_KEY, JSON.stringify(all));
  } catch {
    /* ignorar */
  }
}
