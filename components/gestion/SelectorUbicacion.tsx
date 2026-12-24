'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

import type { Coordenadas } from '@/lib/mapa';

const MapaPunto = dynamic(() => import('@/components/mapa/MapaPunto'), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center bg-slate-900 text-sm text-slate-400">Cargando mapa…</div>,
});

/** Guarda el punto en dos campos ocultos (`latitud`, `longitud`); vacíos = sin ubicar. */
export function SelectorUbicacion({ latitud, longitud }: { latitud?: number; longitud?: number }) {
  const [punto, setPunto] = useState<Coordenadas | null>(latitud || longitud ? { lat: latitud ?? 0, lng: longitud ?? 0 } : null);
  return (
    <div className="space-y-2 sm:col-span-2">
      <p className="text-sm font-medium text-slate-300">Ubicación en el mapa: haz clic sobre el inmueble</p>
      <div className="h-80 overflow-hidden rounded-xl border border-white/10">
        <MapaPunto punto={punto} onCambiar={setPunto} />
      </div>
      <p className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
        {punto ? `Marcado: ${punto.lat.toFixed(6)}, ${punto.lng.toFixed(6)}` : 'Sin marcar'}
        {punto && (
          <button type="button" onClick={() => setPunto(null)} className="text-blue-400 underline">
            Quitar punto
          </button>
        )}
      </p>
      <input type="hidden" name="latitud" value={punto ? punto.lat.toFixed(6) : ''} />
      <input type="hidden" name="longitud" value={punto ? punto.lng.toFixed(6) : ''} />
    </div>
  );
}
