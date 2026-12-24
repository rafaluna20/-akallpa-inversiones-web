import { ES_ENTERO_POSITIVO, respuestaDeArchivo, respuestaError } from '@/lib/adjuntos';
import { llamar } from '@/lib/odoo';
import { leerToken } from '@/lib/session';

export const dynamic = 'force-dynamic';

/** Foto de un proyecto publicado que quien pregunta puede ver. */
export async function GET(request: Request) {
  const token = leerToken();
  if (!token) return respuestaError(401, 'No autorizado.');
  const { searchParams } = new URL(request.url);
  const proyecto = searchParams.get('id') ?? '';
  const archivo = searchParams.get('foto') ?? '';
  if (!ES_ENTERO_POSITIVO.test(proyecto) || !ES_ENTERO_POSITIVO.test(archivo)) return respuestaError(400, 'Solicitud inválida.');

  const r = await llamar<{ nombre: string; mimetype: string; datos: string }>(
    'proyecto/foto', { id: Number(proyecto), foto_id: Number(archivo) }, token);
  if (!r.success) return respuestaError(r.code === 'no_autorizado' ? 401 : 404, 'Archivo no disponible.');
  return respuestaDeArchivo(r.nombre, r.mimetype, r.datos);
}
