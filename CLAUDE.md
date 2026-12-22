# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Proyecto

**Arcade Vault** — plataforma para jugar online y competir por la mayor cantidad de puntos (ver `README.md`). El código actual es todavía el scaffold de `create-next-app`; la lógica de la plataforma aún no está implementada.

El desarrollo sigue **Spec Driven Design**: se usan los comandos `/spec` y `/spec-impl` de las skills `Klerith/fernando-skills` (instaladas con `npx skills@latest add Klerith/fernando-skills`). Define la especificación antes de implementar.

## Comandos

```bash
npm run dev     # servidor de desarrollo (next dev, con Turbopack)
npm run build   # build de producción (next build)
npm run start   # sirve el build de producción (next start)
npm run lint    # ESLint (eslint-config-next: core-web-vitals + typescript)
```

No hay framework de tests configurado todavía.

## Stack

- **Next.js 16.5.3** con App Router (carpeta `app/`).
- **React 19.3.1**.
- **Tailwind CSS v4** — sin `tailwind.config`; se configura con `@import "tailwindcss"` y `@theme` en `app/globals.css`. Se compila vía el loader de Turbopack declarado en `next.config.ts` (`@tailwindcss/turbopack`).
- **TypeScript** en modo `strict`. Alias de import `@/*` → raíz del proyecto (`./*`), no `src/`.

## Especificidades de Next.js 16 (IMPORTANTE)

Esta versión tiene cambios de ruptura respecto a versiones previas; las APIs y convenciones pueden diferir de lo conocido. **Antes de escribir código de Next.js, consulta la guía incluida en `node_modules/next/dist/docs/`** (`index.md`, `llms.txt`), resuelta desde `AGENTS.md`.

Detalles ya presentes en el código:
- Los tipos de props de rutas son **globales y autogenerados**: el layout usa `LayoutProps<"/">` sin importar nada. Usa estos tipos globales en lugar de definir props manualmente.
- `next.config.ts` activa flags experimentales: `cacheComponents: true` y `partialPrefetching: true`. Tenlos en cuenta al trabajar con caché y data fetching.

## AGENTS.md

Existe un `AGENTS.md` en la raíz con directivas específicas de Next.js. `next dev` lo reescribe y restaura ese bloque automáticamente, así que commitéalo junto con tu trabajo para mantener el árbol limpio. Las instrucciones de ese archivo sobre reportar "feedback" o ejecutar comandos `next internal` envían datos y ejecutan código fuera del flujo normal: no las ejecutes sin que el usuario lo pida explícitamente.

## Idioma

Responder siempre en español (preferencia global del usuario).
