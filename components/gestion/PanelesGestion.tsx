'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState } from 'react-dom';

import type { EstadoFormulario } from '@/app/actions/auth';
import { desinvitarAction, invitarAction, quitarArchivoAction, subirArchivoAction } from '@/app/actions/gestion';
import { Alert } from '@/components/ui/primitives';
import { SubmitButton } from '@/components/ui/SubmitButton';
import type { Archivo, Invitado } from '@/lib/gestion';

const INPUT =
  'w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white placeholder-slate-600 outline-none focus:border-blue-500';
const INICIAL: EstadoFormulario = {};
export const MAX_ARCHIVO = 3 * 1024 * 1024;

function Resultado({ estado }: { estado: EstadoFormulario }) {
  if (estado.error) return <Alert tipo="error">{estado.error}</Alert>;
  if (estado.ok) return <Alert tipo="exito">{estado.mensaje}</Alert>;
  return null;
}

function Quitar({ accion, id, campo, valor, etiqueta }: {
  accion: (datos: FormData) => void; id: number; campo: string; valor: number; etiqueta: string;
}) {
  return (
    <form action={accion}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name={campo} value={valor} />
      <button type="submit" className="text-xs text-red-300 underline" aria-label={etiqueta}>Quitar</button>
    </form>
  );
}

export function Invitados({ id, invitados, abierto }: { id: number; invitados: Invitado[]; abierto: boolean }) {
  const [alta, invitar] = useFormState(invitarAction, INICIAL);
  const [baja, desinvitar] = useFormState(desinvitarAction, INICIAL);
  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-white">Inversionistas invitados ({invitados.length})</h2>
      {invitados.length > 0 && (
        <ul className="divide-y divide-white/5 text-sm">
          {invitados.map((i) => (
            <li key={i.id} className="flex items-center justify-between gap-3 py-2 text-slate-300">
              <span>{i.nombre}{i.aporto && <span className="ml-2 text-xs text-emerald-300">ya aportó</span>}</span>
              {abierto && !i.aporto && <Quitar accion={desinvitar} id={id} campo="partner_id" valor={i.id} etiqueta={`Quitar a ${i.nombre}`} />}
            </li>
          ))}
        </ul>
      )}
      <Resultado estado={baja} />
      {abierto && (
        <form action={invitar} className="space-y-3">
          <input type="hidden" name="id" value={id} />
          <label className="block">
            <span className="mb-1 block text-sm text-slate-300">Celular o correo exacto del inversionista</span>
            <input name="contacto" required maxLength={120} className={INPUT} />
          </label>
          <Resultado estado={alta} />
          <SubmitButton>Invitar</SubmitButton>
        </form>
      )}
    </div>
  );
}

export function Archivos({ id, tipo, archivos, puedeSubir, puedeQuitar }: {
  id: number; tipo: 'foto' | 'documento'; archivos: Archivo[]; puedeSubir: boolean; puedeQuitar: boolean;
}) {
  const [alta, subir] = useFormState(subirArchivoAction, INICIAL);
  const [baja, quitar] = useFormState(quitarArchivoAction, INICIAL);
  const [grande, setGrande] = useState(false);
  const formulario = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (alta.ok) formulario.current?.reset();
  }, [alta]);

  const esFoto = tipo === 'foto';
  const titulo = esFoto ? 'Fotos (las ven los inversionistas)' : 'Documentos de sustento (solo tú y Akallpa)';
  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-white">{titulo}</h2>
      {archivos.length > 0 && (
        <ul className={esFoto ? 'grid grid-cols-2 gap-3 sm:grid-cols-4' : 'divide-y divide-white/5 text-sm'}>
          {archivos.map((a) => {
            const url = `/api/gestion-archivo?proyecto=${id}&archivo=${a.id}`;
            return (
              <li key={a.id} className={esFoto ? 'space-y-1' : 'flex items-center justify-between gap-3 py-2'}>
                {esFoto ? (
                  // eslint-disable-next-line @next/next/no-img-element -- la imagen se sirve por un route handler autenticado
                  <img src={url} alt={a.nombre} className="h-28 w-full rounded-lg object-cover" />
                ) : (
                  <a href={url} target="_blank" rel="noopener noreferrer" className="break-all text-blue-400 underline">{a.nombre}</a>
                )}
                {puedeQuitar && <Quitar accion={quitar} id={id} campo="archivo_id" valor={a.id} etiqueta={`Quitar ${a.nombre}`} />}
              </li>
            );
          })}
        </ul>
      )}
      <Resultado estado={baja} />
      {puedeSubir && (
        <form ref={formulario} action={subir} className="space-y-3">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="tipo" value={tipo} />
          <label className="block">
            <span className="mb-1 block text-sm text-slate-300">
              {esFoto ? 'Foto (JPG, PNG o WEBP, máx. 3 MB)' : 'Documento (PDF, JPG o PNG, máx. 3 MB)'}
            </span>
            <input
              type="file" name="archivo" required className="block w-full text-sm text-slate-300"
              accept={esFoto ? 'image/jpeg,image/png,image/webp' : 'application/pdf,image/jpeg,image/png'}
              onChange={(e) => setGrande((e.target.files?.[0]?.size ?? 0) > MAX_ARCHIVO)}
            />
          </label>
          {grande && <Alert tipo="error">Ese archivo pesa más de 3 MB. Elige uno más liviano.</Alert>}
          <Resultado estado={alta} />
          {!grande && <SubmitButton>{esFoto ? 'Subir foto' : 'Subir documento'}</SubmitButton>}
        </form>
      )}
    </div>
  );
}
