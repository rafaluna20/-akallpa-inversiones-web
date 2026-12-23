'use server';

import { llamar } from '@/lib/odoo';

import type { EstadoFormulario } from './auth';

/** Envía una solicitud de registro. No crea ninguna cuenta: la revisa Akallpa. */
export async function registroAction(_previo: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const t = (k: string) => String(formData.get(k) ?? '').trim();
  if (t('nombre').length < 3) return { error: 'Escribe tu nombre completo.' };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t('email'))) return { error: 'Escribe un correo válido.' };
  if (!/^[A-Za-z0-9]{8,15}$/.test(t('documento'))) return { error: 'Escribe tu DNI o carné de extranjería.' };
  if (formData.get('acepta_datos') !== 'on') return { error: 'Debes aceptar el uso de tus datos.' };

  const r = await llamar<{ mensaje: string }>('registro', {
    nombre: t('nombre'), email: t('email'), documento: t('documento'), telefono: t('telefono'),
    referido: t('referido'), sitio_web: t('sitio_web'), acepta_datos: true,
  });
  return r.success ? { ok: true, mensaje: r.mensaje } : { error: r.error };
}
