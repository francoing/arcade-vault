# SPEC 01 — MVP visual: todas las pantallas de Arcade Vault

> **Status:** implementado
> **Depends on:** —
> **Date:** 2026-12-23
> **Objective:** Portar las 5 pantallas del prototipo de `references/templates/` a rutas reales de Next.js 16, solo la capa visual, sin implementar ningún juego.

---

## Section 1 — Por qué existe este spec

El prototipo de `references/templates/` es un SPA de React por CDN (hash-router, componentes en `window`, mock data global). Este spec lo reescribe sobre el stack real del proyecto (Next.js 16 App Router, React 19, TypeScript strict, Tailwind v4) manteniendo exactamente el mismo resultado visual, pero con rutas reales, componentes tipados y los estilos ya migrados a `app/globals.css`.

Se rompe un patrón del prototipo a propósito: el enrutado por hash/estado se reemplaza por rutas de archivos del App Router (decisión cerrada en Fase 2).

---

## Section 2 — Scope

**In:**

- Las 5 pantallas del prototipo, con su misma estructura visual y textos en español:
  - **Biblioteca** (`/`): hero con título + subtítulo, buscador por nombre, chips de categoría (`TODOS`, `ARCADE`, `PUZZLE`, `SHOOTER`, `VERSUS`), grid de tarjetas de juego con efecto *tilt* en hover y estado vacío "NO HAY RESULTADOS".
  - **Detalle** (`/juego/[id]`): carátula grande, tags, descripción larga, `stat-strip` (partidas / mejor global / dificultad), acciones (jugar / volver) y leaderboard lateral con 10 marcas generadas.
  - **Reproductor** (`/juego/[id]/jugar`): HUD (jugador, puntuación, vidas, nivel), pantalla CRT con arena animada falsa (nave + enemigos en CSS), overlay de pausa, marcador que sube por `setInterval` y modal de "FIN DEL JUEGO" con guardar marca.
  - **Salón de la Fama** (`/salon`): tabs por juego, podio (top 1-2-3), tabla de 12 marcas y fila "tu mejor marca" cuando hay sesión.
  - **Auth** (`/auth`): tabs iniciar sesión / crear cuenta, botón invitado, botones sociales (decorativos) y textos legales.
- **Nav** (con panel móvil + backdrop) y **footer**, montados en el layout raíz y presentes en todas las rutas.
- Estado global de **sesión** (usuario / invitado) vía React Context + persistencia en `localStorage` (clave `av_user`).
- Persistencia de **puntuaciones guardadas** en `localStorage` (clave `av_scores`) desde el modal de game over.
- Datos mock portados a módulos TypeScript (`GAMES`, `CATS`, `seededScores`).

**Out of scope (para futuros specs):**

- Lógica real de cualquier juego (el reproductor solo simula; la arena es decorativa).
- Autenticación real, registro real, OAuth de Google/GitHub (los botones no llaman a ningún backend).
- Leaderboard real / backend / base de datos (las marcas son generadas con `seededScores` y las propias salen de `localStorage`).
- Contador de "CRÉDITOS · 03" dinámico (queda estático como en el prototipo).
- Tests automatizados (no hay framework configurado todavía).
- Internacionalización (la app es solo en español).

---

## Section 3 — Data model

No se introduce persistencia nueva respecto al prototipo; se tipa lo que ya existe.

```ts
// lib/types.ts
type GameCategory = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
type GameColor = "cyan" | "magenta" | "yellow" | "green";

interface Game {
  id: string;        // slug, p.ej. "bloque-buster"
  title: string;
  short: string;     // descripción de tarjeta
  long: string;      // descripción de detalle
  cat: GameCategory;
  cover: string;     // clase CSS de carátula, p.ej. "cover-bricks"
  color: GameColor;  // variante de botón "JUGAR"
  best: number;
  plays: string;     // ya formateado, p.ej. "12.4K"
}

interface ScoreRow {
  rank: number;
  name: string;
  score: number;
  date: string;      // "DD/MM/2026"
}

interface User {
  name: string;      // mayúsculas, máx. 10 chars
}

interface SavedScore {
  game: string;      // id de juego
  score: number;
  name: string;
  at: number;        // Date.now()
}
```

Persistencia (igual que el prototipo):

- `localStorage["av_user"]` → `User | null` (JSON).
- `localStorage["av_scores"]` → `SavedScore[]` (JSON).

Convenciones:

- `CATS` incluye `"TODOS"` como primer elemento (filtro, no categoría de datos).
- `seededScores(seed, count)` es determinista (LCG `x = (x*9301+49297) % 233280`): mismas marcas para mismo `seed`.
- El `seed` de cada pantalla se deriva del `id` como en el prototipo (detalle: `id.length*17+3`, salón: `id.length*23+7`).

---

## Section 4 — Implementation plan

1. Crear `lib/types.ts` con las interfaces de arriba.
2. Crear `lib/games.ts` con las constantes `GAMES` (8 juegos) y `CATS`, portadas 1:1 desde `references/templates/data.jsx`, tipadas.
3. Crear `lib/scores.ts` con `seededScores(seed, count)` y el array `PLAYERS`, portados 1:1 y tipados (`ScoreRow[]`).
4. Crear `lib/storage.ts`: helpers tipados y a prueba de SSR para leer/escribir `av_user` y `av_scores` (try/catch, guard de `typeof window`).
5. Crear `components/SessionProvider.tsx` (`"use client"`): Context con `user`, `signIn(user)`, `signOut()`, hidratando desde `av_user` en `useEffect`. Exporta hook `useSession()`.
6. Crear `components/Nav.tsx` (`"use client"`): nav + panel móvil + backdrop, usando `usePathname`/`Link` para el estado activo y `useSession()` para el botón de sesión.
7. Montar `SessionProvider`, `Nav` y el `footer` en `app/layout.tsx`, dentro del frame ya existente (`.av-bg`, `.av-noise`, `#root`, `.av-main`). Verificación manual: cualquier ruta muestra nav + footer.
8. Reescribir `app/page.tsx` (Biblioteca, `"use client"`): hero, buscador, chips y grid con `GameCard`. Cada card enlaza a `/juego/[id]`.
9. Crear `components/GameCard.tsx` (`"use client"`): tarjeta con efecto tilt (mousemove) y botón "JUGAR".
10. Crear `app/juego/[id]/page.tsx` (Detalle, `"use client"`): lee el `id` de params, busca el juego, render de carátula/tags/stat-strip/acciones + leaderboard con `seededScores`. Si el `id` no existe, estado "juego no encontrado" con volver a `/`.
11. Crear `app/juego/[id]/jugar/page.tsx` (Reproductor, `"use client"`): HUD, CRT con arena animada, pausa, marcador por `setInterval`, modal de game over que guarda en `av_scores` vía `lib/storage.ts`. El nombre inicial sale de `useSession()`.
12. Crear `app/salon/page.tsx` (Salón, `"use client"`): tabs por juego, podio, tabla de 12 marcas y fila "tu mejor marca" si `useSession()` tiene usuario.
13. Crear `app/auth/page.tsx` (Auth, `"use client"`): tabs login/registro, formulario (sin backend), invitado y sociales; al enviar llama `signIn()` y navega a `/`.
14. Actualizar `metadata` por ruta (título por pantalla) y revisar que no queden imports/estilos muertos del scaffold.

---

## Section 5 — Acceptance criteria

- [ ] `npm run build` y `npx tsc --noEmit` terminan sin errores.
- [ ] La app carga sin errores ni warnings de hidratación en la consola.
- [ ] `/` muestra el hero, el grid con los 8 juegos, el buscador y los 5 chips.
- [ ] Escribir en el buscador filtra las tarjetas por título; sin coincidencias aparece "NO HAY RESULTADOS".
- [ ] Un chip de categoría distinto de `TODOS` deja solo los juegos de esa categoría.
- [ ] Hacer clic en una tarjeta (o en "JUGAR") navega a `/juego/[id]` del juego correcto.
- [ ] `/juego/[id]` muestra carátula, descripción larga, stat-strip y 10 filas de leaderboard deterministas para ese `id`.
- [ ] "JUGAR AHORA" navega a `/juego/[id]/jugar`; "VOLVER AL VAULT" vuelve a `/`.
- [ ] En el reproductor la puntuación sube sola; "PAUSA" la detiene y muestra el overlay; "REANUDAR" la reanuda.
- [ ] "FIN" abre el modal con la puntuación final; "GUARDAR PUNTUACIÓN" muestra el aviso guardado y escribe en `localStorage["av_scores"]`.
- [ ] `/salon` cambia de tabla al cambiar de tab y muestra podio + 12 filas; con sesión activa aparece la fila "tu mejor marca".
- [ ] `/auth`: "ENTRAR AL VAULT", "CREAR Y JUGAR" e "JUGAR COMO INVITADO" llevan a `/`; tras iniciar sesión el Nav muestra el nombre del usuario.
- [ ] Recargar la página mantiene la sesión (el Nav sigue mostrando el usuario) gracias a `av_user`.
- [ ] El diseño es responsive hasta móvil y el Nav colapsa en el panel hamburguesa por debajo de 840px.

---

## Section 6 — Decisions

- **Sí:** rutas de archivos del App Router (una por pantalla). Es lo idiomático en Next 16 y da URLs reales compartibles.
- **No:** replicar el hash-router/SPA del prototipo. Fiel pero poco idiomático y choca con el App Router.
- **Sí:** React Context + `localStorage` (`av_user`) para la sesión. Persiste al recargar y Nav/Salón reflejan el login, como en el prototipo.
- **No:** solo en memoria o sin estado global. Romperían la continuidad visual entre pantallas.
- **Sí:** persistir puntuaciones en `localStorage` (`av_scores`). Mantiene el flujo "guardar marca" del prototipo.
- **Sí:** conservar la arena CRT animada y el marcador por `setInterval`. Son UI decorativa, no un juego; cumplen "sin juegos".
- **Sí:** componentes cliente (`"use client"`) en todas las pantallas interactivas; acceso a `localStorage` siempre dentro de `useEffect` para no romper el render en servidor.
- **No:** backend/DB para auth y leaderboard. Van en specs futuros; aquí todo es mock.
- **Sí:** datos mock en `lib/` (`games.ts`, `scores.ts`, `types.ts`), usando el alias `@/*` del proyecto.

---

## Section 7 — Risks

| Riesgo | Mitigación |
| --- | --- |
| `localStorage` lanza en SSR / modo privado | Todo acceso pasa por `lib/storage.ts` con guard de `typeof window` y try/catch; la UI sigue funcionando sin persistir. |
| Mismatch de hidratación por leer `localStorage` en el primer render | La sesión se hidrata en `useEffect` (estado inicial neutro), nunca durante el render del servidor. |
| Params dinámicos de ruta en Next 16 | `/juego/[id]` consulta la API de `params` de la versión instalada (`node_modules/next/dist/docs/`) al implementar, en vez de asumir la forma. |

---

## What is **not** in this spec

- Lógica real de los juegos (el reproductor solo simula).
- Autenticación, registro y OAuth reales.
- Leaderboard con backend o base de datos.
- Contador de créditos dinámico.
- Tests automatizados e internacionalización.

Cada uno de ellos, si llega, va en su propio spec.
