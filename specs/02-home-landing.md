# SPEC 02 — Landing page (Home) en la raíz

> **Status:** Implementado
> **Depends on:** SPEC 01
> **Date:** 2026-12-28
> **Objective:** Portar la landing de `references/templates/home-about/home.jsx` a una nueva ruta `/`, moviendo la Biblioteca a `/biblioteca` y actualizando el Nav, solo capa visual con datos mock.

---

## Section 1 — Por qué existe este spec

El SPEC 01 dejó la Biblioteca en `/`. La plantilla nueva (`references/templates/home-about/`) introduce una **landing de marketing** distinta de la Biblioteca: su `home.jsx` navega a la Biblioteca como otra pantalla (`navigate({ name: "biblioteca" })`), lo que implica que la portada deja de ser el grid de juegos.

Este spec adopta esa intención: `/` pasa a ser la landing y la Biblioteca se mueve a `/biblioteca`. Es un cambio de ruptura sobre el SPEC 01 (cambia qué vive en `/`), por eso hay que reapuntar todos los enlaces internos que hoy entienden `/` como "el vault".

La carpeta de la plantilla se llama `home-about` e incluye también `about.jsx`, pero **Acerca de queda fuera de este spec** (decisión cerrada en Fase 2): va en su propio spec futuro.

---

## Section 2 — Scope

**In:**

- Nueva **landing** en `/` (`app/page.tsx`, `"use client"`), portada 1:1 desde `home.jsx` con sus secciones y textos en español:
  - **Hero**: siluetas pixel flotantes decorativas (`FloatingSilhouettes`, 8 SVG), eyebrow "▸ INSERTA UNA MONEDA", título a tres líneas, subtítulo, dos CTAs ("EXPLORAR JUEGOS" → `/biblioteca`, "CREAR CUENTA" → `/auth`) e indicador "DESLIZA ▼".
  - **// 01 ¿Por qué Arcade Vault?**: grid de 4 `feature-card` con íconos pixel (`GAMEPAD`, `FREE`, `TROPHY`, `ROCKET`).
  - **// 02 Juegos disponibles**: `mini-rail` con `GAMES.slice(0, 6)` (del SPEC 01); cada `MiniCard` enlaza a `/juego/[id]`; botón "VER TODOS LOS JUEGOS →" → `/biblioteca`.
  - **Stats**: bloque con "12+ JUEGOS", "MILES DE PARTIDAS", "GLOBAL RANKING".
  - **// 03 Actividad en vivo**: `activity-card` con ticker de "últimas puntuaciones" y lista "top jugadores · hoy" (botón "VER SALÓN →" → `/salon`).
  - **// 04 Precios**: `price-card` del plan gratuito + columna FAQ de 3 preguntas; "EMPEZAR GRATIS →" → `/auth`.
  - **CTA final**: "¿LISTO PARA JUGAR?" + "INSERTAR MONEDA →" → `/biblioteca`.
- Animación de entrada por scroll (`.reveal` → `.in`) con `IntersectionObserver` en un `useEffect`.
- **Mover la Biblioteca actual** de `app/page.tsx` a `app/biblioteca/page.tsx` (+ `app/biblioteca/layout.tsx` con su `metadata`), sin cambios visuales en ella.
- **Actualizar el Nav** (`components/Nav.tsx`): añadir enlace "Inicio" (→ `/`), reapuntar "Biblioteca" a `/biblioteca`, el logo sigue en `/`; estados activos: "Inicio" en `/`, "Biblioteca" en `/biblioteca` y en `/juego/*`.
- **Reapuntar a `/biblioteca`** los enlaces internos que hoy van a `/` entendiéndolo como el vault:
  - `app/auth/page.tsx` (los dos `router.push("/")` tras iniciar sesión / invitado).
  - `app/juego/[id]/page.tsx` (los dos `Link href="/"` de volver / juego no encontrado).
  - `app/juego/[id]/jugar/page.tsx` (los dos `Link href="/"` de volver y del modal de fin).
  - `app/salon/page.tsx` (el `Link href="/"`).
- Portar a `app/globals.css` las reglas CSS de la landing que faltan, desde `references/templates/home-about/styles.css`.
- Ajustar la `metadata` para que `/` tenga título de landing.

**Out of scope (para futuros specs):**

- La página **Acerca de** (`about.jsx`) y su formulario de contacto: su propio spec.
- Enlace "Acerca de" en el Nav: se añade cuando exista esa ruta (no dejar enlace muerto).
- Datos reales en ticker / top jugadores / stats / precios: son mock estático, como en la plantilla.
- Backend, leaderboard real, pagos o cuentas reales (siguen fuera, igual que en el SPEC 01).
- Tests automatizados e internacionalización.

---

## Section 3 — Data model

Este spec **no introduce estructuras de datos nuevas ni persistencia**. Reutiliza `GAMES` del SPEC 01 (`lib/games.ts`) para el `mini-rail`.

Los contenidos de "Actividad en vivo", "top jugadores", stats, precios y FAQ son **literales decorativos** definidos dentro del componente `Home` (arrays locales), portados 1:1 desde `home.jsx`. No se guardan ni se derivan de `localStorage`; son texto fijo.

---

## Section 4 — Implementation plan

1. **Mover la Biblioteca a `/biblioteca`.** Crear `app/biblioteca/page.tsx` con el contenido actual de `app/page.tsx` (Biblioteca) y `app/biblioteca/layout.tsx` con su `metadata` (título "Biblioteca", al estilo de los otros layouts del SPEC 01). Verificación: `/biblioteca` renderiza el grid, buscador y chips. (En este paso `/` aún muestra la Biblioteca vieja; la app sigue corriendo.)
2. **Reapuntar enlaces internos** al vault: en `app/auth/page.tsx`, `app/juego/[id]/page.tsx`, `app/juego/[id]/jugar/page.tsx` y `app/salon/page.tsx`, cambiar los destinos `/` (volver / post-login / fin de juego) por `/biblioteca`. Verificación: desde el salón o un juego, "volver" cae en la Biblioteca.
3. **Portar estilos de la landing.** Añadir a `app/globals.css` las reglas que usa la landing y que no existen todavía (siluetas `home-silos`/`silo`, `home-hero`, `home-title`/`home-sub`/`home-ctas`, `btn xl`/`lg`/`pulse`, `home-section`/`section-head`/`kicker`/`section-title`/`section-rule`, `feature-grid`/`feature-card`/`ft-*`, `mini-rail`/`mini-card`/`mini-*`, `home-stats`/`stat-*`, `activity-grid`/`activity-card`/`ticker`/`tick-row`/`tk-*`/`top-*`/`tp-*`/`lb-link`, `pricing-grid`/`price-card`/`pc-*`/`pricing-faq`/`faq-*`, `home-final`/`final-*`, `reveal`/`in`), copiadas desde `references/templates/home-about/styles.css`. Verificación: no rompe el estilo de las pantallas existentes.
4. **Crear la landing en `/`.** Reescribir `app/page.tsx` (`"use client"`) como el componente `Home`: hero + secciones listadas en el Scope, con los sub-componentes `FloatingSilhouettes`, `MiniCard` y `FeatureIcon` (locales al archivo). El `useReveal` monta el `IntersectionObserver` en `useEffect` y lo desconecta al desmontar. CTAs y enlaces usan `Link`/`useRouter` a `/biblioteca`, `/auth`, `/salon` y `/juego/[id]`. Verificación: `/` muestra la landing completa.
5. **Actualizar el Nav.** En `components/Nav.tsx` añadir el enlace "Inicio" (→ `/`), reapuntar "Biblioteca" a `/biblioteca`, dejar el logo en `/`, y ajustar la lógica de activo: "Inicio" activo solo en `/`; "Biblioteca" activo en `/biblioteca` y `/juego/*`. Reflejar lo mismo en el panel móvil. Verificación: navegar entre Inicio y Biblioteca marca el enlace correcto.
6. **Metadata y limpieza.** Ajustar la `metadata` de `/` (título de landing) y revisar que no queden imports ni estilos muertos del `page.tsx` anterior.

---

## Section 5 — Acceptance criteria

- [ ] `npm run build` y `npx tsc --noEmit` terminan sin errores.
- [ ] La app carga sin errores ni warnings de hidratación en la consola.
- [ ] `/` muestra la landing: hero con título a tres líneas, siluetas pixel, y las secciones // 01, // 02, stats, // 03, // 04 y CTA final.
- [ ] En el hero, "EXPLORAR JUEGOS" e "INSERTAR MONEDA →" llevan a `/biblioteca`; "CREAR CUENTA" y "EMPEZAR GRATIS →" llevan a `/auth`.
- [ ] La sección // 02 muestra 6 `MiniCard` (los 6 primeros de `GAMES`) y cada una navega a `/juego/[id]` del juego correcto.
- [ ] "VER TODOS LOS JUEGOS →" lleva a `/biblioteca`; "VER SALÓN →" lleva a `/salon`.
- [ ] Al hacer scroll, las secciones con `.reveal` aparecen con la animación (`.in`) una sola vez.
- [ ] `/biblioteca` muestra la Biblioteca completa (hero, buscador, 5 chips, grid de 8 juegos) idéntica a como estaba en `/`.
- [ ] El Nav muestra "Inicio", "Biblioteca" y "Salón de la Fama"; "Inicio" se marca activo en `/` y "Biblioteca" en `/biblioteca` y en `/juego/*`; el logo lleva a `/`.
- [ ] Tras iniciar sesión o entrar como invitado en `/auth`, la app navega a `/biblioteca`.
- [ ] Desde un juego ("volver"), desde el modal de fin de juego y desde el Salón, "volver" lleva a `/biblioteca`.
- [ ] El diseño es responsive hasta móvil y el Nav colapsa en el panel hamburguesa (con "Inicio" incluido) por debajo de 840px.

---

## Section 6 — Decisions

- **Sí:** `/` pasa a ser la landing y la Biblioteca se mueve a `/biblioteca`. Es lo que da a entender `home.jsx` (trata la Biblioteca como otra pantalla) y deja la portada como marketing.
- **No:** mantener la Biblioteca en `/` y poner la landing en `/inicio`. Menos cambios, pero la landing no sería la portada, en contra de la plantilla.
- **Sí:** reapuntar los enlaces internos de `/` a `/biblioteca` (auth, detalle, reproductor, salón). Sin esto, "volver al vault" caería en la landing, que es incorrecto.
- **Sí:** solo Home + Nav en este spec; Acerca de va aparte. Mantiene el spec acotado y evita tocar un formulario de contacto que es otra pantalla.
- **No:** añadir el enlace "Acerca de" al Nav ahora. Sería un enlace muerto hasta que exista la ruta; se añade con el spec de Acerca de.
- **Sí:** datos de ticker / top / stats / precios como literales fijos dentro de `Home`, igual que la plantilla. Coherente con el SPEC 01 (leaderboard y auth reales quedan para specs futuros).
- **No:** derivar esos datos de `seededScores` o `av_scores`. Mezclaría capas y adelantaría trabajo de un leaderboard real que no está en scope.
- **Sí:** `Home` es componente cliente (`"use client"`) por el `IntersectionObserver` y los `onClick`/router de los CTAs.
- **Sí:** portar solo las reglas CSS de la landing que faltan a `globals.css`, no duplicar el `styles.css` completo de la plantilla.

---

## Section 7 — Risks

| Riesgo | Mitigación |
| --- | --- |
| Queda algún enlace apuntando a `/` esperando la Biblioteca y cae en la landing | El plan enumera los archivos exactos (auth, detalle, reproductor, salón, Nav) a reapuntar; el acceptance verifica "volver" desde cada uno. |
| `IntersectionObserver` o acceso al DOM en render de servidor | Se monta dentro de `useEffect` (nunca en render) y se desconecta en el cleanup; `Home` es `"use client"`. |
| Colisión de nombres de clases CSS entre la landing y pantallas del SPEC 01 | Las clases de la landing usan prefijos propios (`home-*`, `mini-*`, `feature-*`, `activity-*`, `pricing-*`); al portar se verifica que no pisan reglas existentes. |

---

## What is **not** in this spec

- La página **Acerca de** y su formulario de contacto.
- El enlace "Acerca de" en el Nav.
- Datos reales en ticker, top jugadores, stats o precios (son mock estático).
- Backend, leaderboard real, cuentas reales o pagos.
- Tests automatizados e internacionalización.

Cada uno de ellos, si llega, va en su propio spec.
