# SPEC 03 — Página Acerca de + contacto con Resend

> **Status:** implementado
> **Depends on:** SPEC 01, SPEC 02
> **Date:** 2026-12-28
> **Objective:** Portar la página Acerca de de `references/templates/home-about/about.jsx` a la ruta `/acerca-de` y hacer que su formulario de contacto envíe correos reales con Resend desde un Route Handler.

---

## Section 1 — Por qué existe este spec

El SPEC 02 portó la landing y dejó explícitamente fuera la página **Acerca de** y su enlace en el Nav, para su propio spec. Este es ese spec.

Además, el prototipo (`about.jsx`) **no envía nada**: su formulario solo muestra una animación de "terminal" de éxito simulada. Aquí se añade envío real de correo con **Resend**, lo que introduce una pieza de backend que el proyecto no tenía (hasta ahora todo era mock del lado cliente): un Route Handler que corre en el servidor, una clave secreta por variable de entorno y estados de error reales en el formulario.

---

## Section 2 — Scope

**In:**

- Nueva página **Acerca de** en `/acerca-de` (`app/acerca-de/page.tsx`, `"use client"`), portada desde `about.jsx`:
  - **Hero**: kicker "▸ ACERCA DE", título, párrafo de misión y `highlight-row` de 3 bloques con íconos pixel (`HEART`, `BROWSER`, `PLANT`).
  - **Divider** animado (`about-divider` con 24 píxeles).
  - **Contacto** (`contact-grid`): columna de intro (kicker, título, subtítulo, 3 `tips`) y formulario (nombre, correo, mensaje).
  - Animación de entrada por scroll (`.reveal` → `.in`) con `IntersectionObserver` en `useEffect`.
- `app/acerca-de/layout.tsx` con `metadata` (título "Acerca de").
- **Envío real con Resend** vía Route Handler `app/api/contact/route.ts` (servidor):
  - `POST` que recibe `{ name, email, message }` en JSON.
  - Valida los tres campos (no vacíos + formato básico de email); responde `400` si son inválidos.
  - Llama a Resend con remitente de pruebas `onboarding@resend.dev` y destinatario leído de env (`CONTACT_TO_EMAIL`).
  - Responde `200 { ok: true }` en éxito y `500 { ok: false }` si Resend falla o falta configuración.
- **Estados del formulario** (cliente): `idle` → `sending` (botón deshabilitado) → `success` (animación terminal del template) o `error` (mensaje de fallo con reintento). Se conserva el `shake` del template cuando se envía con campos vacíos (validación de cliente previa al fetch).
- **Dependencia** `resend` añadida a `package.json`.
- **Variables de entorno**: `RESEND_API_KEY` y `CONTACT_TO_EMAIL` en `.env.local` (no versionado) y documentadas en un `.env.example` versionado con valores placeholder.
- **Nav** (`components/Nav.tsx`): añadir el enlace "Acerca de" (→ `/acerca-de`) en barra de escritorio y panel móvil, con estado activo en `/acerca-de` (resuelve el pendiente del SPEC 02).
- Portar a `app/globals.css` las reglas CSS de Acerca de y del formulario que falten, desde `references/templates/home-about/styles.css`.

**Out of scope (para futuros specs):**

- Remitente con dominio propio verificado en Resend (se usa `onboarding@resend.dev`, que solo entrega al correo de la cuenta Resend). La verificación DNS se hará aparte.
- Rate limiting, captcha o cualquier anti-spam del endpoint.
- Persistir los mensajes enviados (no se guardan en ninguna base ni `localStorage`).
- Autorespuesta al remitente, plantillas HTML elaboradas del correo o adjuntos.
- Tests automatizados (no hay framework configurado) e internacionalización.

---

## Section 3 — Data model

No hay persistencia. La única estructura nueva es el cuerpo de la petición de contacto, compartido entre cliente y Route Handler:

```ts
// lib/contact.ts
export interface ContactPayload {
  name: string;
  email: string;
  message: string;
}
```

Variables de entorno (no son datos persistidos; configuran el envío):

- `RESEND_API_KEY` → clave de la API de Resend (secreta, solo servidor).
- `CONTACT_TO_EMAIL` → dirección de destino. Mientras el remitente sea `onboarding@resend.dev`, **debe ser el correo de la cuenta Resend** (Resend solo entrega ahí en modo pruebas).

El remitente es una constante del Route Handler: `Arcade Vault <onboarding@resend.dev>`.

---

## Section 4 — Implementation plan

1. **Preparar Resend y entorno.** Instalar la dependencia `resend` (`npm install resend`). Crear `.env.example` (versionado) con `RESEND_API_KEY=` y `CONTACT_TO_EMAIL=` y valores placeholder. Verificar que `.env.local` está ignorado por git (si no, añadirlo a `.gitignore`). Crear `.env.local` local con los valores reales (no se commitea). Verificación: `git status` no muestra `.env.local`.
2. **Tipo compartido.** Crear `lib/contact.ts` con la interfaz `ContactPayload`. Verificación: `tsc` lo resuelve desde el alias `@/lib/contact`.
3. **Route Handler.** Crear `app/api/contact/route.ts`: `POST` que parsea el JSON, valida (`name`/`email`/`message` no vacíos y email con formato básico), instancia `Resend` con `RESEND_API_KEY`, envía el correo (`from` constante, `to: CONTACT_TO_EMAIL`, asunto y cuerpo con los datos) y responde `200`/`400`/`500` según corresponda. Verificación: `curl` con cuerpo válido devuelve `{ ok: true }` y llega el correo; cuerpo inválido devuelve `400`.
4. **Portar estilos.** Añadir a `app/globals.css` las reglas que usa Acerca de y que no existen aún (`about`, `about-hero`, `about-title`, `about-mission`, `highlight-row`, `highlight`, `hl-icon`/`hl-text`, `about-divider`, `div-bar`, `div-pixels`, `about-contact`, `contact-grid`, `contact-intro`, `contact-title`, `contact-sub`, `contact-tips`, `tip`, `contact-form`, `field`, `terminal-success`, `term-bar`, `term-body`, etc.), copiadas desde `references/templates/home-about/styles.css`. Verificación: no rompe el estilo de las pantallas existentes.
5. **Página Acerca de.** Crear `app/acerca-de/page.tsx` (`"use client"`) con el componente `About` portado: hero + highlights (`HighlightIcon`) + divider + `contact-grid`. El formulario mantiene su estado local (`name`/`email`/`message`), valida vacíos con `shake`, y al enviar hace `fetch("/api/contact", { method: "POST" })` manejando los estados `sending`/`success`/`error`. Crear `app/acerca-de/layout.tsx` con `metadata`. Verificación: `/acerca-de` renderiza y, con la clave configurada, el envío muestra la terminal de éxito.
6. **Nav.** En `components/Nav.tsx` añadir el enlace "Acerca de" (→ `/acerca-de`) en la barra y en el panel móvil, con `isAbout = pathname.startsWith("/acerca-de")`. Verificación: el enlace aparece y se marca activo en `/acerca-de`.
7. **Metadata y limpieza.** Revisar títulos por ruta y que no queden imports ni estilos muertos.

---

## Section 5 — Acceptance criteria

- [ ] `npm run build` y `npx tsc --noEmit` terminan sin errores.
- [ ] `.env.local` no aparece en `git status` (está ignorado); `.env.example` sí está versionado con placeholders.
- [ ] `POST /api/contact` con `{ name, email, message }` válidos responde `200 { ok: true }` y, con `RESEND_API_KEY` y `CONTACT_TO_EMAIL` configurados, el correo llega al destino.
- [ ] `POST /api/contact` con algún campo vacío o email mal formado responde `400` y no intenta enviar.
- [ ] Si falta `RESEND_API_KEY`/`CONTACT_TO_EMAIL` o Resend falla, el endpoint responde `500 { ok: false }` (no revienta el proceso).
- [ ] `/acerca-de` muestra el hero con misión, los 3 highlights, el divider y el formulario de contacto.
- [ ] Enviar el formulario con algún campo vacío dispara el `shake` y no llama a la API.
- [ ] Enviar con datos válidos deshabilita el botón mientras envía y muestra la animación de terminal de éxito al terminar.
- [ ] Si la API responde error, el formulario muestra un estado de error con opción de reintentar (no se pierde lo escrito).
- [ ] El Nav muestra "Acerca de" (escritorio y móvil) y se marca activo en `/acerca-de`.
- [ ] El diseño es responsive hasta móvil (el `contact-grid` pasa a una columna).

---

## Section 6 — Decisions

- **Sí:** ruta `/acerca-de` en español, coherente con la UI y con `/biblioteca`/`/salon`. El Nav usa el texto "Acerca de".
- **No:** `/about`. Mezclaría inglés en las URLs del resto de la app en español.
- **Sí:** envío vía Route Handler `app/api/contact/route.ts`. La clave vive solo en el servidor; es fácil de probar con `curl` y no depende de matices de `cacheComponents`.
- **No:** Server Action. Menos boilerplate, pero su interacción con los flags experimentales del proyecto añade incertidumbre innecesaria.
- **Sí:** remitente de pruebas `onboarding@resend.dev` por ahora. Permite implementar y probar sin verificar dominio.
- **No (por ahora):** dominio propio verificado. Requiere setup DNS fuera del código; va en otro momento. Por eso `CONTACT_TO_EMAIL` debe ser el correo de la cuenta Resend mientras tanto.
- **Sí:** estados `sending`/`success`/`error` en el formulario. El envío real puede fallar y el usuario debe enterarse; se conserva lo escrito para reintentar.
- **Sí:** secretos en `.env.local` (no versionado) + `.env.example` documentado. Nunca se commitea la clave.
- **No:** persistir los mensajes. El correo es el entregable; guardar historial es otro spec si llega.
- **No:** anti-spam/rate limiting en este spec. Necesario en producción, pero es una pieza aparte.

---

## Section 7 — Risks

| Riesgo | Mitigación |
| --- | --- |
| Filtrar `RESEND_API_KEY` al repo | La clave vive en `.env.local` (ignorado); solo se versiona `.env.example` con placeholders. El Route Handler la lee de `process.env`, nunca se expone al cliente. |
| `onboarding@resend.dev` solo entrega al correo de la cuenta Resend | `CONTACT_TO_EMAIL` se documenta como "el correo de tu cuenta Resend" mientras no haya dominio verificado; se registra en Decisiones y Scope. |
| El endpoint revienta si falta configuración | El Route Handler valida la presencia de env y el resultado de Resend, y responde `500 { ok: false }` en vez de lanzar sin control. |
| Abuso del formulario (spam) | Fuera de alcance explícito; se deja anotado para un spec de rate limiting/captcha. |

---

## What is **not** in this spec

- Remitente con dominio propio verificado en Resend (verificación DNS).
- Rate limiting, captcha u otro anti-spam del endpoint.
- Persistir los mensajes enviados.
- Autorespuesta, plantillas HTML elaboradas o adjuntos en el correo.
- Tests automatizados e internacionalización.

Cada uno de ellos, si llega, va en su propio spec.
