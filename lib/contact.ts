// lib/contact.ts — contrato del formulario de contacto, compartido entre el
// cliente (app/acerca-de) y el Route Handler (app/api/contact).

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
}
