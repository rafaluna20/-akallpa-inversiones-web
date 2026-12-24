'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { sincronizarSaldoAction } from '@/app/actions/operaciones';

const ESPERA_MS = 10_000; // Odoo admite 6 lecturas por minuto
const RUTAS = ['/', '/cuenta'];

/**
 * Pone el saldo al día sin que el inversionista haga nada: al abrir Inicio o Mi cuenta y al volver a la pestaña
 * (por ejemplo después de depositar desde la billetera).
 */
export function SincronizarSaldo() {
  const ruta = usePathname();
  const router = useRouter();
  const ultima = useRef(0);
  const [aviso, setAviso] = useState('');

  const sincronizar = useCallback(
    async (siempreRefrescar: boolean) => {
      if (Date.now() - ultima.current < ESPERA_MS) return;
      ultima.current = Date.now();
      try {
        const r = await sincronizarSaldoAction();
        if (r.acreditado > 0) setAviso(r.texto);
        // Al volver a la pestaña la pantalla puede estar vieja aunque el aviso de la billetera ya lo haya acreditado.
        if (r.acreditado > 0 || siempreRefrescar) router.refresh();
      } catch {
        // Silencioso: queda la sincronización periódica y el botón «Ya deposité».
      }
    },
    [router]
  );

  useEffect(() => {
    if (RUTAS.includes(ruta)) void sincronizar(false);
  }, [ruta, sincronizar]);

  useEffect(() => {
    const alVolver = () => {
      if (document.visibilityState === 'visible') void sincronizar(true);
    };
    document.addEventListener('visibilitychange', alVolver);
    return () => document.removeEventListener('visibilitychange', alVolver);
  }, [sincronizar]);

  if (!aviso) return null;
  return (
    <p role="status" className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
      {aviso}
    </p>
  );
}
