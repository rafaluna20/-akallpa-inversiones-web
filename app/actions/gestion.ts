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

/** Lee el formulario del remate. Un monto vacío vale 0 (dato que aún no se conoce). */
function leerDatos(formData: FormData): { error: string } | { datos: Record<string, string | number> } {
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
  for (const k of ['latitud', 'longitud']) datos[k] = Number(texto(formData, k)) || 0;
  return { datos };
}

/** Crea o corrige un remate en borrador. */
export async function guardarRemateAction(_previo: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const id = Number(formData.get('id')) || null;
  const leido = leerDatos(formData);
  if ('error' in leido) return leido;
  const { datos } = leido;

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

const MAX_ARCHIVO = 3 * 1024 * 1024;

async function operar(ruta: string, params: Record<string, unknown>, id: number, mensaje: string): Promise<EstadoFormulario> {
  if (!Number.isInteger(id) || id <= 0) return { error: 'Proyecto inválido.' };
  const r = await llamarAutenticado<Record<string, never>>(ruta, { id, ...params });
  if (!r.success) return error(r.code, r.error);
  revalidatePath(`/gestion/${id}`);
  return { ok: true, mensaje };
}

export async function invitarAction(_previo: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const contacto = texto(formData, 'contacto');
  if (!contacto) return { error: 'Escribe el celular o el correo.' };
  return operar('gestora/invitar', { contacto }, Number(formData.get('id')), 'Invitación registrada.');
}

export async function desinvitarAction(_previo: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  return operar('gestora/desinvitar', { partner_id: Number(formData.get('partner_id')) }, Number(formData.get('id')), 'Invitación quitada.');
}

export async function subirArchivoAction(_previo: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const archivo = formData.get('archivo');
  if (!(archivo instanceof File) || archivo.size === 0) return { error: 'Elige un archivo.' };
  if (archivo.size > MAX_ARCHIVO) return { error: 'El archivo debe pesar como máximo 3 MB.' };
  const datos = Buffer.from(await archivo.arrayBuffer()).toString('base64');
  return operar('gestora/archivo/subir', { tipo: texto(formData, 'tipo'), nombre: archivo.name.slice(-120), datos },
    Number(formData.get('id')), 'Archivo subido.');
}

export async function quitarArchivoAction(_previo: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  return operar('gestora/archivo/quitar', { archivo_id: Number(formData.get('archivo_id')) }, Number(formData.get('id')), 'Archivo quitado.');
}

/** Tras la aprobación el gestor no edita: pide el cambio y Akallpa lo aplica o lo rechaza. */
export async function pedirCambioAction(_previo: EstadoFormulario, formData: FormData): Promise<EstadoFormulario> {
  const motivo = texto(formData, 'motivo');
  if (!motivo) return { error: 'Explica el motivo del cambio.' };
  const leido = leerDatos(formData);
  if ('error' in leido) return leido;
  return operar('gestora/cambio/pedir', { datos: leido.datos, motivo }, Number(formData.get('id')), 'Pedido enviado a Akallpa.');
}
