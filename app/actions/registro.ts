'use server';

import { llamar } from '@/lib/odoo';

import type { EstadoFormulario } from './auth';

/** Envía la solicitud. La cuenta no se activa hasta que Akallpa la apruebe. */
export async function registroAction(_previo: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const t = (k: string) => String(formData.get(k) ?? '').trim();
  if (t('nombre').length < 3) return { error: 'Escribe tu nombre completo.' };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t('email'))) return { error: 'Escribe un correo válido.' };
  if (!/^[A-Za-z0-9]{8,15}$/.test(t('documento'))) return { error: 'Escribe tu DNI o carné de extranjería.' };
  const password = String(formData.get('password') ?? '');
  if (password.length < 10) return { error: 'La contraseña debe tener al menos 10 caracteres.' };
  if (password !== String(formData.get('password2') ?? '')) return { error: 'Las contraseñas no coinciden.' };
  if (formData.get('acepta_datos') !== 'on') return { error: 'Debes aceptar el uso de tus datos.' };

  const r = await llamar<{ mensaje: string }>('registro', {
    nombre: t('nombre'), email: t('email'), documento: t('documento'), telefono: t('telefono'),
    referido: t('referido'), sitio_web: t('sitio_web'), password, acepta_datos: true,
  });
  return r.success ? { ok: true, mensaje: r.mensaje } : { error: r.error };
}
