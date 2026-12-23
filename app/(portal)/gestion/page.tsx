import type { Metadata } from 'next';
import Link from 'next/link';

import { Alert, Badge, Card, EmptyState, PageTitle } from '@/components/ui/primitives';
import { llamarAutenticado } from '@/lib/auth';
import { mensajeDeError } from '@/lib/errores';
import { formatearMoneda } from '@/lib/format';
import { ESTADO, REVISION, type ResumenGestion } from '@/lib/gestion';

export const metadata: Metadata = { title: 'Mis remates' };

export default async function GestionPage() {
  const r = await llamarAutenticado<{ gestora: string; proyectos: ResumenGestion[] }>('gestora/proyectos');
  if (!r.success) return <Alert tipo="error">{r.code === 'no_permitido' ? r.error : mensajeDeError(r)}</Alert>;

  return (
    <div className="space-y-8">
      <PageTitle titulo="Mis remates" subtitulo={`Los proyectos que administra ${r.gestora}.`} />
      <p>
        <Link href="/gestion/nuevo" className="inline-flex rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">
          Nuevo remate
        </Link>
        <Link href="/reportes/gestora" className="ml-4 text-sm text-blue-400 underline">
          Ver nuestro historial
        </Link>
      </p>
      {r.proyectos.length === 0 ? (
        <EmptyState titulo="Aún no tienes remates" descripcion="Crea el primero y envíalo a revisión." />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {r.proyectos.map((p) => (
            <li key={p.id}>
              <Link href={`/gestion/${p.id}`} className="block">
                <Card>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-semibold text-white">{p.nombre}</h2>
                    <Badge tono={REVISION[p.revision].tono}>{REVISION[p.revision].texto}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-slate-400">
                    {ESTADO[p.estado] ?? p.estado} · {p.publicado ? 'Visible en el portal' : 'No publicado'}
                  </p>
                  <p className="mt-1 text-sm text-slate-300">
                    {formatearMoneda(p.capital_aportado, p.moneda)} de {formatearMoneda(p.capital_objetivo, p.moneda)}
                  </p>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
