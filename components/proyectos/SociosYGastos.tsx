import { EmptyState } from '@/components/ui/primitives';
import { formatearFecha, formatearMoneda, formatearPorcentaje } from '@/lib/format';
import type { GastosProyecto, Socio } from '@/lib/types';

export function ListaSocios({ socios, moneda }: { socios: Socio[]; moneda: string }) {
  if (socios.length === 0) return <EmptyState titulo="Aún no hay inversores en este proyecto" />;
  const total = socios.reduce((suma, s) => suma + s.monto, 0);
  return (
    <div>
      <p className="mb-4 text-sm text-slate-400">
        {socios.length} {socios.length === 1 ? 'inversor' : 'inversores'} · recaudado{' '}
        <span className="font-mono text-emerald-300">{formatearMoneda(total, moneda)}</span>
      </p>
      <ul className="space-y-3">
        {socios.map((s, i) => (
          <li
            key={i}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
              s.yo ? 'border-blue-500/40 bg-blue-500/10' : 'border-white/5 bg-slate-900/30'
            }`}
          >
            <p className="font-semibold text-white">
              {s.nombre}
              {s.yo && <span className="ml-2 rounded-full bg-blue-500 px-2 py-0.5 text-xs">Tú</span>}
            </p>
            <p className="font-mono text-sm text-slate-200">
              {formatearMoneda(s.monto, moneda)} <span className="text-slate-500">({formatearPorcentaje(s.porcentaje, 2)})</span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface PropsGastos {
  proyectoId: number;
  gastos: GastosProyecto;
  moneda: string;
  porcentaje: number;
  reserva: number | null;
}

export function ListaGastos({ proyectoId, gastos, moneda, porcentaje, reserva }: PropsGastos) {
  if (gastos.lineas.length === 0) return <EmptyState titulo="Todavía no hay gastos registrados" />;
  const resumen = [
    { etiqueta: 'Total gastado', valor: formatearMoneda(gastos.total, moneda) },
    { etiqueta: 'Según tu porcentaje', valor: formatearMoneda((gastos.total * porcentaje) / 100, moneda) },
  ];
  if (reserva) {
    resumen.push({
      etiqueta: `Reserva de ${formatearMoneda(reserva, moneda)}: queda`,
      valor: formatearMoneda(reserva - gastos.total_sin_adjudicacion, moneda),
    });
  }
  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {resumen.map((r) => (
          <div key={r.etiqueta} className="rounded-xl border border-white/5 bg-slate-800/50 p-4">
            <dt className="text-xs text-slate-400">{r.etiqueta}</dt>
            <dd className="mt-1 font-mono text-lg font-semibold text-white">{r.valor}</dd>
          </div>
        ))}
      </dl>
      {reserva ? <p className="text-xs text-slate-500">La reserva no incluye el pago de la adjudicación.</p> : null}
      <ul className="space-y-3">
        {gastos.lineas.map((g) => (
          <li key={g.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/5 bg-slate-900/30 p-4">
            <div className="min-w-0">
              <p className="break-words font-semibold text-white">{g.concepto || 'Gasto'}</p>
              <p className="text-xs text-slate-500">{[formatearFecha(g.fecha), g.categoria, g.tercero].filter(Boolean).join(' · ')}</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-slate-100">{formatearMoneda(g.monto, moneda)}</p>
              {g.move_id ? (
                <a
                  href={`/api/comprobante-gasto?proyecto=${proyectoId}&move=${g.move_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-400 underline"
                >
                  Ver comprobante
                </a>
              ) : (
                <span className="text-xs text-slate-600">Sin comprobante</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
