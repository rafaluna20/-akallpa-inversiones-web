'use server';

import { revalidatePath } from 'next/cache';
import { redirect, RedirectType } from 'next/navigation';

import { llamarAutenticado } from '@/lib/auth';
import { formatearMoneda } from '@/lib/format';
import type { ActualizacionDeposito } from '@/lib/types';
import { aporteSchema, MENSAJE_POR_CODIGO, retiroSchema } from '@/lib/validation';

import type { EstadoFormulario } from './auth';

interface SolicitudAporte {
  aporte: { id: number };
}

interface SolicitudRetiro {
  retiro: { id: number };
}

function mensajeDeError(codigo: string, texto: string): string {
  // Los errores de reglas de negocio ya vienen redactados para el usuario; el resto se traduce.
  if (codigo === 'negocio' || codigo === 'validacion') return texto;
  return MENSAJE_POR_CODIGO[codigo] ?? texto;
}

/** Aporta a un proyecto: Odoo lo descuenta al instante (o lo rechaza) y se pasa al comprobante. */
export async function crearAporteAction(_previo: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const datos = aporteSchema.safeParse({
    proyectoId: formData.get('proyectoId'),
    monto: formData.get('monto'),
    llave: formData.get('llave'),
  });
  if (!datos.success) return { error: datos.error.issues[0].message };

  const r = await llamarAutenticado<SolicitudAporte>('aporte/crear', {
    proyecto_id: datos.data.proyectoId,
    monto: datos.data.monto,
    llave: datos.data.llave,
  });
  if (!r.success) return { error: mensajeDeError(r.code, r.error) };

  revalidatePath('/', 'layout'); // el saldo de la cabecera y de todas las pantallas cambió
  // "replace": con el botón Atrás no se vuelve a un formulario ya enviado.
  redirect(`/comprobante/aporte/${r.aporte.id}`, RedirectType.replace);
}

/** Solicita un retiro hacia tu cuenta de destino verificada. El monto queda retenido hasta que se apruebe. */
export async function crearRetiroAction(_previo: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const datos = retiroSchema.safeParse({ monto: formData.get('monto'), llave: formData.get('llave') });
  if (!datos.success) return { error: datos.error.issues[0].message };

  const r = await llamarAutenticado<SolicitudRetiro>('retiro/crear', { monto: datos.data.monto, llave: datos.data.llave });
  if (!r.success) return { error: mensajeDeError(r.code, r.error) };

  revalidatePath('/', 'layout');
  redirect(`/comprobante/retiro/${r.retiro.id}`, RedirectType.replace);
}

/**
 * "Ya deposité": pide a Odoo que lea de inmediato los movimientos del banco para que un depósito recién hecho
 * desde la billetera aparezca en el saldo sin esperar a la sincronización automática.
 */
export async function actualizarDepositosAction(_previo: EstadoFormulario, _formData: FormData): Promise<EstadoFormulario> {
  const r = await llamarAutenticado<ActualizacionDeposito>('deposito/actualizar', {});
  if (!r.success) return { error: mensajeDeError(r.code, r.error) };

  revalidatePath('/');
  revalidatePath('/cuenta');
  revalidatePath('/cuenta/depositar');
  return {
    ok: true,
    mensaje:
      r.acreditado > 0
        ? `Se acreditaron ${formatearMoneda(r.acreditado, r.moneda)}. Tu saldo disponible es ${formatearMoneda(r.saldo, r.moneda)}.`
        : 'Todavía no vemos tu depósito. Puede tardar unos segundos: vuelve a intentarlo en un momento.',
  };
}

/** Lectura silenciosa del banco al abrir o volver al portal. Devuelve lo recién acreditado (0 si nada o si falla). */
export async function sincronizarSaldoAction(): Promise<{ acreditado: number; texto: string }> {
  const r = await llamarAutenticado<ActualizacionDeposito>('deposito/actualizar', {});
  if (!r.success || !(r.acreditado > 0)) return { acreditado: 0, texto: '' };
  return { acreditado: r.acreditado, texto: `Se acreditaron ${formatearMoneda(r.acreditado, r.moneda)} a tu saldo.` };
}
