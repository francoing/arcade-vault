// lib/types.ts — tipos compartidos de Arcade Vault (ver specs/01-mvp-visual-pantallas.md)

export type GameCategory = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
export type GameColor = "cyan" | "magenta" | "yellow" | "green";

export interface Game {
  id: string; // slug, p.ej. "bloque-buster"
  title: string;
  short: string; // descripción de tarjeta
  long: string; // descripción de detalle
  cat: GameCategory;
  cover: string; // clase CSS de carátula, p.ej. "cover-bricks"
  color: GameColor; // variante de botón "JUGAR"
  best: number;
  plays: string; // ya formateado, p.ej. "12.4K"
}

export interface ScoreRow {
  rank: number;
  name: string;
  score: number;
  date: string; // "DD/MM/2026"
}

export interface User {
  name: string; // mayúsculas, máx. 10 chars
}

export interface SavedScore {
  game: string; // id de juego
  score: number;
  name: string;
  at: number; // Date.now()
}
