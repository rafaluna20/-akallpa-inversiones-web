import { Alert, EmptyState } from '@/components/ui/primitives';
import { formatearFecha, formatearMonto } from '@/lib/format';
import type { Remate } from '@/lib/types';

const CAJA = 'rounded-xl border border-white/5 bg-slate-800/50 p-4';

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className={CAJA}>
      <dt className="mb-1 text-sm text-gray-400">{etiqueta}</dt>
      <dd className="whitespace-pre-line text-base font-semibold text-white">{valor}</dd>
    </div>
  );
}

/** En qué va un remate judicial: línea de etapas, dinero y datos del expediente. */
export function RemateEtapas({ remate, moneda }: { remate: Remate; moneda: string }) {
  const actual = remate.etapas.findIndex((e) => e.codigo === remate.etapa);
  const monto = (v: number | null) => (v === null ? 'Sin definir' : formatearMonto(v, moneda));
  const d = remate.detalle;

  return (
    <div className="space-y-6">
      <ol aria-label="Etapas del remate" className="space-y-2">
        {remate.etapas.map((e, i) => (
          <li key={e.codigo} aria-current={i === actual ? 'step' : undefined} className="flex items-center gap-3 text-sm">
            <span
              aria-hidden
              className={`h-3 w-3 shrink-0 rounded-full ${i < actual ? 'bg-green-500' : i === actual ? 'bg-blue-400' : 'bg-slate-700'}`}
            />
            <span className={i === actual ? 'font-bold text-white' : i < actual ? 'text-slate-300' : 'text-slate-500'}>{e.nombre}</span>
          </li>
        ))}
      </ol>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Dato etiqueta="Fecha de la subasta" valor={remate.fecha_subasta ? formatearFecha(remate.fecha_subasta) : 'Sin definir'} />
        <Dato etiqueta="Precio base" valor={monto(remate.precio_base)} />
        <Dato etiqueta="Garantía para participar" valor={monto(remate.garantia)} />
        <Dato etiqueta="Reserva para gastos" valor={monto(remate.reserva)} />
        {remate.precio_adjudicacion !== null && <Dato etiqueta="Precio de adjudicación" valor={monto(remate.precio_adjudicacion)} />}
        <Dato etiqueta="Ocupación del inmueble" valor={remate.ocupacion ?? 'Sin verificar'} />
        <Dato
          etiqueta="Si no se gana"
          valor={remate.gastos_si_pierde === 'socios' ? 'Los gastos se reparten entre los socios' : 'Los socios recuperan el 100 % de su aporte'}
        />
      </dl>

      {d ? (
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Dato etiqueta="Expediente" valor={d.expediente ?? 'Sin definir'} />
          <Dato etiqueta="Juzgado" valor={d.juzgado ?? 'Sin definir'} />
          <Dato etiqueta="Partida registral" valor={d.partida ?? 'Sin definir'} />
          <Dato etiqueta="Cargas y gravámenes" valor={d.cargas ?? 'Sin registrar'} />
        </dl>
      ) : (
        <EmptyState titulo="Datos del expediente reservados" descripcion="Los ven las personas invitadas y quienes participan." />
      )}

      <Alert tipo="info">
        Un remate judicial puede perderse, anularse o demorar mucho. No hay plazo ni rendimiento garantizado.
      </Alert>
    </div>
  );
}
