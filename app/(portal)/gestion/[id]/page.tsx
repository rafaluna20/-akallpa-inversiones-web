import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { EnviarRevision, FormularioRemate } from '@/components/gestion/FormulariosGestion';
import { Archivos, Invitados } from '@/components/gestion/PanelesGestion';
import { Alert, Badge, Card, PageTitle, Stat } from '@/components/ui/primitives';
import { llamarAutenticado } from '@/lib/auth';
import { mensajeDeError } from '@/lib/errores';
import { formatearMoneda } from '@/lib/format';
import { ESTADO, REVISION, type DetalleGestion } from '@/lib/gestion';

export const metadata: Metadata = { title: 'Mi remate' };

export default async function DetalleGestionPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const r = await llamarAutenticado<DetalleGestion>('gestora/proyecto', { id });
  if (!r.success) {
    if (r.code === 'no_encontrado' || r.code === 'no_permitido') notFound();
    return <Alert tipo="error">{mensajeDeError(r)}</Alert>;
  }
  const { proyecto: p, datos, socios, comisiones } = r;
  const abierto = r.abierto ?? false;

  return (
    <div className="space-y-8">
      <PageTitle titulo={p.nombre} subtitulo={`${ESTADO[p.estado] ?? p.estado} · ${p.publicado ? 'Visible en el portal' : 'No publicado'}`} />
      <Badge tono={REVISION[p.revision].tono}>{REVISION[p.revision].texto}</Badge>
      {p.revision === 'observado' && p.observacion && <Alert tipo="error">Observaciones de Akallpa: {p.observacion}</Alert>}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat etiqueta="Capital objetivo" valor={formatearMoneda(p.capital_objetivo, p.moneda)} />
        <Stat etiqueta="Aportado" valor={formatearMoneda(p.capital_aportado, p.moneda)} />
        <Stat etiqueta="Socios" valor={socios.length} />
      </div>

      {socios.length > 0 && (
        <Card>
          <h2 className="mb-3 font-semibold text-white">Socios</h2>
          <ul className="divide-y divide-white/5 text-sm">
            {socios.map((s, i) => (
              <li key={i} className="flex justify-between py-2 text-slate-300">
                <span>{s.nombre}</span>
                <span className="font-mono">{formatearMoneda(s.aportado, p.moneda)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {comisiones.map((c, i) => (
        <Alert key={i} tipo={c.estado === 'pagada' ? 'exito' : 'info'}>
          Tu comisión de {formatearMoneda(c.monto, p.moneda)} {c.estado === 'pagada' ? 'ya fue pagada.' : 'está por pagar: envía tu comprobante a Akallpa.'}
        </Alert>
      ))}

      {p.estado === 'liquidado' && (
        <p>
          <a href={`/reportes/cierre/${p.id}`} className="text-blue-400 underline">Ver el reporte de cierre</a>
        </p>
      )}

      {p.editable ? (
        <>
          <Card><FormularioRemate id={p.id} datos={datos} /></Card>
          <Card><EnviarRevision id={p.id} /></Card>
        </>
      ) : (
        <Card>
          <h2 className="mb-3 font-semibold text-white">Datos del remate</h2>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {[
              ['Expediente', datos.expediente], ['Juzgado', datos.juzgado], ['Partida', datos.partida], ['Ubicación', datos.ubicacion],
              ['Fecha de la subasta', datos.fecha_subasta], ['Precio base', formatearMoneda(datos.precio_base, p.moneda)],
              ['Garantía', formatearMoneda(datos.garantia, p.moneda)], ['Comisión', `${datos.comision} %`],
            ].map(([etiqueta, valor]) => (
              <div key={etiqueta}>
                <dt className="text-xs uppercase text-slate-500">{etiqueta}</dt>
                <dd className="text-slate-200">{valor || '—'}</dd>
              </div>
            ))}
          </dl>
        </Card>
      )}

      {(r.cambios ?? []).map((c) => (
        <Alert key={c.id} tipo={c.estado === 'aprobado' ? 'exito' : c.estado === 'rechazado' ? 'error' : 'info'}>
          <strong>Cambio {c.estado}:</strong> {c.motivo}
          <span className="block whitespace-pre-line">{c.resumen}</span>
          {c.respuesta && <span className="block">Akallpa: {c.respuesta}</span>}
        </Alert>
      ))}
      {r.puede_pedir_cambio && (
        <Card>
          <details>
            <summary className="cursor-pointer font-semibold text-white">Pedir un cambio de datos (precio, ubicación, fechas…)</summary>
            <div className="mt-4"><FormularioRemate id={p.id} datos={datos} cambio /></div>
          </details>
        </Card>
      )}

      {r.invitados && <Card><Invitados id={p.id} invitados={r.invitados} abierto={abierto} /></Card>}
      {r.fotos && <Card><Archivos id={p.id} tipo="foto" archivos={r.fotos} puedeSubir={abierto} puedeQuitar={abierto} /></Card>}
      {r.documentos && (
        <Card><Archivos id={p.id} tipo="documento" archivos={r.documentos} puedeSubir={abierto} puedeQuitar={p.editable} /></Card>
      )}
    </div>
  );
}
