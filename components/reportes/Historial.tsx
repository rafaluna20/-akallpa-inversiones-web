import { Reporte, Tabla } from '@/components/reportes/Reporte';
import { Alert, EmptyState, Stat } from '@/components/ui/primitives';
import { llamarAutenticado } from '@/lib/auth';
import { mensajeDeError } from '@/lib/errores';
import { formatearFecha, formatearMoneda } from '@/lib/format';
import { porcentaje, type HistorialGestora } from '@/lib/reportes';

/** Historial de resultados reales de una gestora: la propia, o la del proyecto indicado. */
export async function Historial({ proyectoId }: { proyectoId?: number }) {
  const r = await llamarAutenticado<HistorialGestora>('reporte/gestora', proyectoId ? { proyecto_id: proyectoId } : {});
  if (!r.success) return <Alert tipo="error">{r.code === 'no_encontrado' ? r.error : mensajeDeError(r)}</Alert>;
  const s = (v: number) => formatearMoneda(v, r.moneda);
  const t = r.totales;

  return (
    <Reporte titulo={`Historial de ${r.gestora}`} subtitulo="Resultados reales, incluidos los remates que no se ganaron.">
      <div className="grid gap-4 sm:grid-cols-4">
        <Stat etiqueta="Liquidados" valor={t.cerrados} ayuda={`${t.con_perdida} con pérdida`} />
        <Stat etiqueta="No ganados o anulados" valor={t.perdidos} />
        <Stat etiqueta="En curso" valor={t.en_curso} />
        <Stat etiqueta="Rendimiento para socios" valor={porcentaje(t.roi)} />
      </div>
      {r.cerrados.length ? (
        <Tabla
          columnas={['Proyecto', 'Liquidado', 'Capital', 'Ganancia socios', 'ROI', 'Meses']}
          filas={r.cerrados.map((c) => [c.proyecto, formatearFecha(c.fecha), s(c.capital), s(c.ganancia), porcentaje(c.roi), c.meses ?? '—'])}
        />
      ) : (
        <EmptyState titulo="Todavía no tiene proyectos liquidados" />
      )}
    </Reporte>
  );
}
