// app/api/contact/route.ts — recibe el formulario de /acerca-de y envía el
// mensaje por correo con Resend. La clave vive solo en el servidor (env).

import { Resend } from "resend";
import type { ContactPayload } from "@/lib/contact";

// Nota: no se declara `export const runtime` porque `cacheComponents` del
// proyecto lo prohíbe; el runtime de Node (que Resend necesita) ya es el
// predeterminado en los Route Handlers.

// Remitente de pruebas de Resend (sin dominio verificado todavía).
const FROM = "Arcade Vault <onboarding@resend.dev>";

// Validación básica de email (no pretende ser exhaustiva).
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValid(body: unknown): body is ContactPayload {
  if (typeof body !== "object" || body === null) return false;
  const { name, email, message } = body as Record<string, unknown>;
  return (
    typeof name === "string" &&
    typeof email === "string" &&
    typeof message === "string" &&
    name.trim().length > 0 &&
    message.trim().length > 0 &&
    EMAIL_RE.test(email.trim())
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "JSON inválido" }, { status: 400 });
  }

  if (!isValid(body)) {
    return Response.json(
      { ok: false, error: "Campos inválidos" },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    // Falta configuración del servidor: no es culpa del usuario.
    return Response.json(
      { ok: false, error: "Servicio de correo no configurado" },
      { status: 500 },
    );
  }

  const { name, email, message } = body;

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: FROM,
      to: [to],
      replyTo: email.trim(),
      subject: `Arcade Vault · nuevo mensaje de ${name.trim()}`,
      text: `Nombre: ${name.trim()}\nCorreo: ${email.trim()}\n\n${message.trim()}`,
    });

    if (error) {
      return Response.json({ ok: false, error: "No se pudo enviar" }, { status: 500 });
    }

    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: "No se pudo enviar" }, { status: 500 });
  }
}
