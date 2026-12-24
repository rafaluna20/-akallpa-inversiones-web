'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { useFormState, useFormStatus } from 'react-dom';

import { loginAction, type EstadoFormulario } from '@/app/actions/auth';
import { actualizarDepositosAction, crearAporteAction, crearRetiroAction } from '@/app/actions/operaciones';
import { Alert } from '@/components/ui/primitives';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { formatearMoneda } from '@/lib/format';
import { nuevaLlave } from '@/lib/uuid';
import { parsearMonto } from '@/lib/validation';

const CLASE_INPUT =
  'w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-white placeholder-slate-600 ' +
  'outline-none transition-colors focus:border-blue-500';

const ESTADO_INICIAL: EstadoFormulario = {};

/** Una llave de idempotencia por formulario abierto: doble clic o reintento no crean dos solicitudes. */
function useLlave(): string {
  const [llave, setLlave] = useState('');
  useEffect(() => {
    setLlave(nuevaLlave());
  }, []);
  return llave;
}

interface ConfirmacionProps {
  accion: (datos: FormData) => void;
  error?: string;
  ocultos?: Record<string, string | number>;
  id: string;
  etiqueta: string;
  ayuda: ReactNode;
  moneda: string;
  saldoDisponible: number;
  /** Máximo adicional al saldo (p. ej. lo que falta captar). */
  tope?: number;
  tituloResumen: string;
  advertencia: string;
  textoConfirmar: string;
}

/** Dos pasos: escribir el monto y confirmarlo viendo cuánto saldo quedará. */
function FormularioConConfirmacion(p: ConfirmacionProps) {
  const llave = useLlave();
  const [texto, setTexto] = useState('');
  const [revisando, setRevisando] = useState(false);
  const [aviso, setAviso] = useState('');
  const monto = parsearMonto(texto);

  function revisar() {
    let problema = '';
    if (!(monto > 0)) problema = 'Ingresa un monto válido (hasta 2 decimales).';
    else if (monto > p.saldoDisponible) problema = 'No tienes saldo suficiente para esta operación.';
    else if (p.tope !== undefined && monto > p.tope) problema = 'El monto supera lo que falta por captar.';
    setAviso(problema);
    setRevisando(!problema);
  }

  return (
    <form action={p.accion} className="space-y-5" noValidate>
      <input type="hidden" name="llave" value={llave} />
      {Object.entries(p.ocultos ?? {}).map(([nombre, valor]) => (
        <input key={nombre} type="hidden" name={nombre} value={valor} />
      ))}
      <div hidden={revisando}>
        <label htmlFor={p.id} className="mb-1 block text-sm font-medium text-slate-300">{p.etiqueta}</label>
        <input
          id={p.id}
          name="monto"
          inputMode="decimal"
          autoComplete="off"
          required
          className={CLASE_INPUT}
          placeholder="0.00"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value);
            setAviso('');
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault(); // Enter no envía: primero se revisa
            revisar();
          }}
        />
        <p className="mt-2 text-xs text-slate-500">{p.ayuda}</p>
      </div>
      {aviso && <Alert tipo="error">{aviso}</Alert>}
      {p.error && <Alert tipo="error">{p.error}</Alert>}
      {revisando ? (
        <div key="confirmar" className="space-y-4">
          <section aria-label={p.tituloResumen} className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
            <h3 className="mb-3 font-semibold text-white">{p.tituloResumen}</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-400">Monto</dt>
                <dd className="font-mono text-lg font-bold text-white">{formatearMoneda(monto, p.moneda)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-400">Saldo que te quedará</dt>
                <dd className="font-mono text-slate-200">
                  {formatearMoneda(Math.round((p.saldoDisponible - monto) * 100) / 100, p.moneda)}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-amber-300">{p.advertencia}</p>
          </section>
          <SubmitButton
            className={llave ? '' : 'pointer-events-none opacity-60'}
            /* el segundo clic de un doble clic sobre «Continuar» no debe confirmar */
            onClick={(e) => {
              if (e.detail > 1) e.preventDefault();
            }}
          >
            {p.textoConfirmar}
          </SubmitButton>
          <BotonCambiar onClick={() => setRevisando(false)} />
        </div>
      ) : (
        <button
          key="continuar"
          type="button"
          onClick={revisar}
          className="w-full rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-3 font-bold text-white shadow-lg transition-all hover:from-blue-600 hover:to-purple-700 active:scale-[0.98]"
        >
          Continuar
        </button>
      )}
    </form>
  );
}

function BotonCambiar({ onClick }: { onClick: () => void }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      className="w-full rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:text-white disabled:opacity-50"
    >
      Cambiar monto
    </button>
  );
}

export function LoginForm() {
  const [estado, accion] = useFormState(loginAction, ESTADO_INICIAL);
  return (
    <form action={accion} className="space-y-5" noValidate>
      <div>
        <label htmlFor="login" className="mb-1 block text-sm font-medium text-slate-300">Correo electrónico</label>
        <input id="login" name="login" type="email" autoComplete="username" required className={CLASE_INPUT} placeholder="tu@correo.com" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-300">Contraseña</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={CLASE_INPUT} />
      </div>
      {estado.error && <Alert tipo="error">{estado.error}</Alert>}
      <SubmitButton>Ingresar</SubmitButton>
    </form>
  );
}

interface AporteProps {
  proyectoId: number;
  moneda: string;
  saldoDisponible: number;
  faltante: number;
}

export function AporteForm({ proyectoId, moneda, saldoDisponible, faltante }: AporteProps) {
  const [estado, accion] = useFormState(crearAporteAction, ESTADO_INICIAL);
  return (
    <FormularioConConfirmacion
      accion={accion}
      error={estado.error}
      ocultos={{ proyectoId }}
      id="monto"
      etiqueta={`Monto a aportar (${moneda})`}
      moneda={moneda}
      saldoDisponible={saldoDisponible}
      tope={faltante}
      tituloResumen="Confirma tu aporte"
      advertencia="Se descuenta de tu saldo al confirmar y pasa al proyecto. No podrás retirarlo por tu cuenta."
      textoConfirmar="Confirmar aporte"
      ayuda={
        <>
          Saldo disponible: <span className="font-mono">{formatearMoneda(saldoDisponible, moneda)}</span> · Falta captar:{' '}
          <span className="font-mono">{formatearMoneda(faltante, moneda)}</span>
        </>
      }
    />
  );
}

interface RetiroProps {
  moneda: string;
  saldoDisponible: number;
  tieneCuentaDestino: boolean;
}

export function RetiroForm({ moneda, saldoDisponible, tieneCuentaDestino }: RetiroProps) {
  const [estado, accion] = useFormState(crearRetiroAction, ESTADO_INICIAL);
  if (!tieneCuentaDestino) {
    return (
      <Alert tipo="error">
        Aún no tienes una cuenta de destino verificada. Contacta a Akallpa para registrarla y poder solicitar retiros.
      </Alert>
    );
  }
  return (
    <FormularioConConfirmacion
      accion={accion}
      error={estado.error}
      id="monto-retiro"
      etiqueta={`Monto a retirar (${moneda})`}
      moneda={moneda}
      saldoDisponible={saldoDisponible}
      tituloResumen="Confirma tu retiro"
      advertencia="Se descuenta de tu saldo al confirmar y va a tu cuenta verificada."
      textoConfirmar="Confirmar retiro"
      ayuda={
        <>
          Disponible: <span className="font-mono">{formatearMoneda(saldoDisponible, moneda)}</span>. El retiro va a tu cuenta verificada.
        </>
      }
    />
  );
}

/** Botón "Ya deposité": trae ya los movimientos del banco. */
export function ActualizarDepositosForm() {
  const [estado, accion] = useFormState(actualizarDepositosAction, ESTADO_INICIAL);
  return (
    <form action={accion} className="space-y-4">
      {estado.error && <Alert tipo="error">{estado.error}</Alert>}
      {estado.ok && estado.mensaje && <Alert tipo="exito">{estado.mensaje}</Alert>}
      <SubmitButton>Ya deposité, actualizar mi saldo</SubmitButton>
    </form>
  );
}
