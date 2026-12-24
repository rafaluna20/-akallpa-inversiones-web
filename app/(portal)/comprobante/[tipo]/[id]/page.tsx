import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Alert, Card, PageTitle } from '@/components/ui/primitives';
import { llamarAutenticado, requerirSesion } from '@/lib/auth';
import { mensajeDeError } from '@/lib/errores';
import { formatearFecha, formatearMoneda } from '@/lib/format';
import type { Participacion, RetiroResumen } from '@/lib/types';

export const metadata: Metadata = { title: 'Comprobante' };

const ESTADO_APORTE: Record<string, string> = {
  confirmado: 'Confirmado',
  pendiente: 'Pendiente de confirmación',
  devuelto: 'Devuelto',
  rechazado: 'Rechazado',
};
const ESTADO_RETIRO: Record<string, string> = {
  solicitado: 'Solicitado: tesorería debe aprobarlo',
  aprobado: 'Aprobado: en proceso de pago',
  pagado: 'Pagado',
  rechazado: 'Rechazado',
};

interface Dato {
  etiqueta: string;
  valor: string;
}

/** Comprobante de un aporte o retiro. Los datos salen de Odoo, filtrados por el usuario de la sesión. */
export default async function ComprobantePage({ params }: { params: { tipo: string; id: string } }) {
  if (!['aporte', 'retiro'].includes(params.tipo) || !/^\d+$/.test(params.id)) notFound();
  const id = Number(params.id);
  const { me } = await requerirSesion();
  const cuenta = me.cuentas[0];

  let titulo: string;
  let datos: Dato[];
  if (params.tipo === 'aporte') {
    const r = await llamarAutenticado<{ participaciones: Participacion[] }>('participaciones');
    if (!r.success) return <Alert tipo="error">{mensajeDeError(r)}</Alert>;
    const participacion = r.participaciones.find((p) => p.aportes.some((a) => a.id === id));
    const aporte = participacion?.aportes.find((a) => a.id === id);
    if (!participacion || !aporte) notFound();
    titulo = aporte.estado === 'confirmado' ? 'Aporte realizado' : 'Tu aporte';
    datos = [
      { etiqueta: 'Comprobante', valor: `APORTE-${aporte.id}` },
      { etiqueta: 'Proyecto', valor: participacion.proyecto },
      { etiqueta: 'Fecha', valor: formatearFecha(aporte.fecha) },
      { etiqueta: 'Monto', valor: formatearMoneda(aporte.monto, participacion.moneda) },
      { etiqueta: 'Estado', valor: ESTADO_APORTE[aporte.estado] ?? aporte.estado },
    ];
  } else {
    const r = await llamarAutenticado<{ retiros: RetiroResumen[] }>('retiros');
    if (!r.success) return <Alert tipo="error">{mensajeDeError(r)}</Alert>;
    const retiro = r.retiros.find((x) => x.id === id);
    if (!retiro) notFound();
    titulo = 'Retiro registrado';
    datos = [
      { etiqueta: 'Comprobante', valor: `RETIRO-${retiro.id}` },
      { etiqueta: 'Fecha', valor: formatearFecha(retiro.fecha.slice(0, 10)) },
      { etiqueta: 'Monto', valor: formatearMoneda(retiro.monto, retiro.moneda) },
      { etiqueta: 'Estado', valor: ESTADO_RETIRO[retiro.estado] ?? retiro.estado },
    ];
  }
  if (cuenta) datos.push({ etiqueta: 'Saldo disponible ahora', valor: formatearMoneda(cuenta.saldo, cuenta.moneda) });

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <PageTitle titulo={titulo} subtitulo="Guarda el número de comprobante para cualquier consulta." />
      <Card>
        <dl className="space-y-3 text-sm">
          {datos.map((d) => (
            <div key={d.etiqueta} className="flex justify-between gap-4">
              <dt className="text-slate-400">{d.etiqueta}</dt>
              <dd className="text-right font-mono text-slate-100">{d.valor}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <p className="flex flex-wrap gap-3">
        <Link
          href={params.tipo === 'aporte' ? '/mis-inversiones' : '/cuenta'}
          prefetch={false}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
        >
          {params.tipo === 'aporte' ? 'Ver mis inversiones' : 'Ver mi cuenta'}
        </Link>
        <Link href="/proyectos" prefetch={false} className="px-4 py-2 text-sm text-slate-300 underline hover:text-white">
          Ver proyectos
        </Link>
      </p>
    </div>
  );
}
