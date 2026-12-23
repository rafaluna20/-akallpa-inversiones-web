import type { Metadata } from 'next';

import { Reporte, Tabla } from '@/components/reportes/Reporte';
import { Alert, EmptyState, Stat } from '@/components/ui/primitives';
import { llamarAutenticado } from '@/lib/auth';
import { mensajeDeError } from '@/lib/errores';
import { formatearFecha, formatearMoneda } from '@/lib/format';
import { porcentaje, type Cartera } from '@/lib/reportes';

export const metadata: Metadata = { title: 'Mi cartera' };

export default async function CarteraPage() {
  const r = await llamarAutenticado<Cartera>('reporte/cartera');
  if (!r.success) return <Alert tipo="error">{mensajeDeError(r)}</Alert>;
  const s = (v: number) => formatearMoneda(v, r.moneda);
  const t = r.totales;

  return (
    <Reporte titulo="Mi cartera" subtitulo={`${r.inversionista} · solo resultados ya cobrados, sin proyecciones`}>
      <div className="grid gap-4 sm:grid-cols-4">
        <Stat etiqueta="Ganancia cobrada" valor={s(t.ganancia)} tono={t.ganancia < 0 ? 'rojo' : 'verde'} />
        <Stat etiqueta="Rendimiento" valor={porcentaje(t.roi)} />
        <Stat etiqueta="Rendimiento anual (TIR)" valor={porcentaje(t.tir_anual)} />
        <Stat etiqueta="Capital en curso" valor={s(t.capital_abierto)} />
      </div>
      <h2 className="font-semibold text-white">Proyectos liquidados</h2>
      {r.cerrados.length ? (
        <Tabla
          columnas={['Proyecto', 'Liquidado', 'Capital', 'Cobrado', 'Ganancia', 'ROI', 'Meses']}
          filas={r.cerrados.map((c) => [c.proyecto, formatearFecha(c.fecha), s(c.capital), s(c.cobrado), s(c.ganancia), porcentaje(c.roi), c.meses ?? '—'])}
        />
      ) : (
        <EmptyState titulo="Aún no tienes proyectos liquidados" />
      )}
      {r.abiertos.length > 0 && (
        <>
          <h2 className="font-semibold text-white">Proyectos en curso (al costo)</h2>
          <Tabla columnas={['Proyecto', 'Capital']} filas={r.abiertos.map((a) => [a.proyecto, s(a.capital)])} />
        </>
      )}
    </Reporte>
  );
}
