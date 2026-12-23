'use client';

import { useFormState } from 'react-dom';

import type { EstadoFormulario } from '@/app/actions/auth';
import { registroAction } from '@/app/actions/registro';
import { Alert } from '@/components/ui/primitives';
import { SubmitButton } from '@/components/ui/SubmitButton';

const INPUT = 'w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-blue-500';
const INICIAL: EstadoFormulario = {};
const CAMPOS = [
  ['nombre', 'Nombre completo', 'text', 'name'],
  ['email', 'Correo electrónico', 'email', 'email'],
  ['documento', 'DNI o carné de extranjería', 'text', 'off'],
  ['telefono', 'Teléfono', 'tel', 'tel'],
  ['referido', '¿Quién te invitó?', 'text', 'off'],
  ['password', 'Contraseña (mínimo 10 caracteres)', 'password', 'new-password'],
  ['password2', 'Repite la contraseña', 'password', 'new-password'],
] as const;

export function FormularioRegistro() {
  const [estado, accion] = useFormState(registroAction, INICIAL);
  if (estado.ok) return <Alert tipo="exito">{estado.mensaje}</Alert>;
  return (
    <form action={accion} className="space-y-4" noValidate>
      {CAMPOS.map(([nombre, etiqueta, tipo, auto]) => (
        <label key={nombre} className="block">
          <span className="mb-1 block text-sm font-medium text-slate-300">{etiqueta}</span>
          <input name={nombre} type={tipo} autoComplete={auto} className={INPUT} />
        </label>
      ))}
      <input name="sitio_web" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <label className="flex items-start gap-2 text-sm text-slate-300">
        <input name="acepta_datos" type="checkbox" className="mt-1" />
        <span>Autorizo a Akallpa a usar estos datos para evaluar mi solicitud y contactarme.</span>
      </label>
      {estado.error && <Alert tipo="error">{estado.error}</Alert>}
      <SubmitButton>Enviar solicitud</SubmitButton>
    </form>
  );
}
