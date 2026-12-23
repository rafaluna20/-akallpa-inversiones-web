'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { llamarAutenticado } from '@/lib/auth';
import { MENSAJE_POR_CODIGO, parsearMonto } from '@/lib/validation';

import type { EstadoFormulario } from './auth';

const MONTOS = { precio_base: 'Precio base', garantia: 'Garantía', reserva: 'Reserva', capital_objetivo: 'Capital objetivo' };
const TEXTOS = ['nombre', 'expediente', 'juzgado', 'partida', 'ubicacion', 'descripcion', 'cargas', 'ocupacion', 'gastos_si_pierde', 'fecha_subasta', 'fecha_limite'];

const texto = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const error = (codigo: string, mensaje: string) => ({
  error: codigo === 'negocio' || codigo === 'validacion' || codigo === 'no_permitido' ? mensaje : (MENSAJE_POR_CODIGO[codigo] ?? mensaje),
});

/** Crea o corrige un remate en borrador. Un monto vacío vale 0 (dato que aún no se conoce). */
export async function guardarRemateAction(_previo: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const id = Number(formData.get('id')) || null;
  const datos: Record<string, string | number> = Object.fromEntries(TEXTOS.map((k) => [k, texto(formData, k)]));
  if (!datos.nombre) return { error: 'Ponle un nombre al remate.' };
  if (!datos.partida) return { error: 'Indica la partida registral.' };

  for (const [campo, etiqueta] of Object.entries(MONTOS)) {
    const escrito = texto(formData, campo);
    const monto = escrito ? parsearMonto(escrito) : 0;
    if (Number.isNaN(monto)) return { error: `${etiqueta}: escribe un monto válido (hasta 2 decimales, sin separador de miles).` };
    datos[campo] = monto;
  }
  const comision = parsearMonto(texto(formData, 'comision'));
  if (Number.isNaN(comision) || comision > 20) return { error: 'La comisión debe estar entre 0 y 20 %.' };
  datos.comision = comision;

  const r = await llamarAutenticado<{ id: number }>('gestora/proyecto/guardar', id ? { id, datos } : { datos });
  if (!r.success) return error(r.code, r.error);

  revalidatePath('/gestion');
  if (!id) redirect(`/gestion/${r.id}`);
  revalidatePath(`/gestion/${id}`);
  return { ok: true, mensaje: 'Cambios guardados.' };
}

/** Envía el remate a Akallpa. Desde ese momento ya no se puede editar. */
export async function enviarRevisionAction(_previo: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const id = Number(formData.get('id'));
  if (!Number.isInteger(id) || id <= 0) return { error: 'Proyecto inválido.' };
  const r = await llamarAutenticado<Record<string, never>>('gestora/proyecto/enviar', { id });
  if (!r.success) return error(r.code, r.error);

  revalidatePath('/gestion');
  revalidatePath(`/gestion/${id}`);
  return { ok: true, mensaje: 'Enviado a Akallpa para revisión.' };
}
