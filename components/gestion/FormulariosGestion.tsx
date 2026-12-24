'use client';

import { useFormState } from 'react-dom';

import type { EstadoFormulario } from '@/app/actions/auth';
import { enviarRevisionAction, guardarRemateAction, pedirCambioAction } from '@/app/actions/gestion';
import { SelectorUbicacion } from '@/components/gestion/SelectorUbicacion';
import { Alert } from '@/components/ui/primitives';
import { SubmitButton } from '@/components/ui/SubmitButton';
import type { DatosRemate } from '@/lib/gestion';

const INPUT =
  'w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white placeholder-slate-600 ' +
  'outline-none transition-colors focus:border-blue-500';
const INICIAL: EstadoFormulario = {};

function Campo({ nombre, etiqueta, valor, tipo = 'text', ayuda, requerido }: {
  nombre: string; etiqueta: string; valor?: string | number; tipo?: 'text' | 'date' | 'monto'; ayuda?: string; requerido?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-300">{etiqueta}</span>
      <input name={nombre} className={INPUT} required={requerido} defaultValue={valor || (valor === 0 && nombre === 'comision' ? 0 : '')}
        type={tipo === 'date' ? 'date' : 'text'} inputMode={tipo === 'monto' ? 'decimal' : undefined} />
      {ayuda && <span className="mt-1 block text-xs text-slate-500">{ayuda}</span>}
    </label>
  );
}

function Area({ nombre, etiqueta, valor }: { nombre: string; etiqueta: string; valor?: string }) {
  return (
    <label className="block sm:col-span-2">
      <span className="mb-1 block text-sm font-medium text-slate-300">{etiqueta}</span>
      <textarea name={nombre} rows={3} maxLength={3000} className={INPUT} defaultValue={valor} />
    </label>
  );
}

export function FormularioRemate({ id, datos, cambio }: { id?: number; datos?: DatosRemate; cambio?: boolean }) {
  const [estado, accion] = useFormState(cambio ? pedirCambioAction : guardarRemateAction, INICIAL);
  return (
    <form action={accion} className="space-y-5" noValidate>
      {id && <input type="hidden" name="id" value={id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo nombre="nombre" etiqueta="Nombre del remate" valor={datos?.nombre} requerido />
        <Campo nombre="ubicacion" etiqueta="Ubicación (distrito o zona)" valor={datos?.ubicacion} />
        <Campo nombre="expediente" etiqueta="Expediente judicial" valor={datos?.expediente} />
        <Campo nombre="juzgado" etiqueta="Juzgado" valor={datos?.juzgado} />
        <Campo nombre="partida" etiqueta="Partida registral" valor={datos?.partida} requerido />
        <Campo nombre="fecha_subasta" etiqueta="Fecha de la subasta" valor={datos?.fecha_subasta} tipo="date" />
        <Campo nombre="precio_base" etiqueta="Precio base (S/)" valor={datos?.precio_base} tipo="monto" />
        <Campo nombre="garantia" etiqueta="Garantía para participar (S/)" valor={datos?.garantia} tipo="monto" />
        <Campo nombre="reserva" etiqueta="Reserva para gastos (S/)" valor={datos?.reserva} tipo="monto" />
        <Campo nombre="capital_objetivo" etiqueta="Capital objetivo (S/)" valor={datos?.capital_objetivo} tipo="monto"
          ayuda="Debe cubrir al menos el precio base más la reserva." />
        <Campo nombre="comision" etiqueta="Tu comisión (% de la utilidad)" valor={datos?.comision ?? 20} tipo="monto" ayuda="De 0 a 20." />
        <Campo nombre="fecha_limite" etiqueta="Fecha límite para aportar" valor={datos?.fecha_limite} tipo="date" />
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-300">Ocupación</span>
          <select name="ocupacion" className={INPUT} defaultValue={datos?.ocupacion ?? 'sin_verificar'}>
            <option value="sin_verificar">Sin verificar</option>
            <option value="desocupado">Desocupado</option>
            <option value="propietario">Ocupado por el propietario</option>
            <option value="terceros">Ocupado por terceros</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-300">Gastos si no se gana</span>
          <select name="gastos_si_pierde" className={INPUT} defaultValue={datos?.gastos_si_pierde ?? 'gestor'}>
            <option value="gestor">Los asume el gestor</option>
            <option value="socios">Los asumen los socios</option>
          </select>
        </label>
        <SelectorUbicacion latitud={datos?.latitud} longitud={datos?.longitud} />
        <Area nombre="descripcion" etiqueta="Descripción para los inversionistas" valor={datos?.descripcion} />
        <Area nombre="cargas" etiqueta="Cargas y gravámenes" valor={datos?.cargas} />
      </div>
      {estado.error && <Alert tipo="error">{estado.error}</Alert>}
      {estado.ok && <Alert tipo="exito">{estado.mensaje}</Alert>}
      {cambio && <Campo nombre="motivo" etiqueta="Motivo del cambio" requerido />}
      <SubmitButton>{cambio ? 'Pedir el cambio a Akallpa' : id ? 'Guardar cambios' : 'Crear borrador'}</SubmitButton>
    </form>
  );
}

export function EnviarRevision({ id }: { id: number }) {
  const [estado, accion] = useFormState(enviarRevisionAction, INICIAL);
  return (
    <form action={accion} className="space-y-3">
      <input type="hidden" name="id" value={id} />
      <p className="text-sm text-slate-400">Guarda tus cambios antes de enviar. Después de enviarlo no podrás editarlo.</p>
      {estado.error && <Alert tipo="error">{estado.error}</Alert>}
      <SubmitButton>Enviar a revisión de Akallpa</SubmitButton>
    </form>
  );
}
