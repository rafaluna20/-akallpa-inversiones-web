import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Reporte, Tabla } from '@/components/reportes/Reporte';
import { Alert } from '@/components/ui/primitives';
import { llamarAutenticado } from '@/lib/auth';
import { mensajeDeError } from '@/lib/errores';
import { formatearFecha, formatearMoneda } from '@/lib/format';
import type { CierreProyecto } from '@/lib/reportes';

export const metadata: Metadata = { title: 'Cierre del proyecto' };

export default async function CierreProyectoPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const r = await llamarAutenticado<CierreProyecto>('reporte/cierre', { id });
  if (!r.success) {
    if (r.code === 'no_encontrado') notFound();
    return <Alert tipo="error">{mensajeDeError(r)}</Alert>;
  }
  const s = (v: number) => formatearMoneda(v, r.moneda);
  const x = r.resumen;
  const resultado: [string, string][] = [
    ['Capital de los socios', s(x.capital)],
    ['Ventas', s(x.ventas)],
    ['Gastos', s(x.gastos)],
    ...(x.ajuste ? ([['Ajuste del contador', s(x.ajuste)]] as [string, string][]) : []),
    ['Utilidad neta', s(x.utilidad_neta)],
    [`Comisión de la gestora (${x.comision_pct} %)`, s(x.comision)],
    ['Utilidad para los socios', s(x.para_socios)],
    ['Total pagado a los socios', s(x.total_pagado)],
  ];

  return (
    <Reporte titulo={`Cierre: ${r.proyecto}`} subtitulo={`Liquidado el ${formatearFecha(r.fecha)}${r.gestora ? ` · Gestora: ${r.gestora}` : ''}`}>
      <Tabla columnas={['Resultado', 'Monto']} filas={resultado} />
      {r.gastos.length > 0 && (
        <>
          <h2 className="font-semibold text-white">Gastos por categoría</h2>
          <Tabla columnas={['Categoría', 'Monto']} filas={r.gastos.map((g) => [g.categoria, s(g.monto)])} />
        </>
      )}
      <h2 className="font-semibold text-white">{r.vista_gestora ? 'Reparto por socio' : 'Tu reparto'}</h2>
      <Tabla columnas={['Socio', 'Capital', 'Ganancia', 'Total']} filas={r.socios.map((o) => [o.nombre, s(o.capital), s(o.ganancia), s(o.total)])} />
    </Reporte>
  );
}
