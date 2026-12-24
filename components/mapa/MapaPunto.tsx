'use client';

/** Mapa para marcar UN punto. Solo en el navegador: se importa con `dynamic(..., { ssr: false })`. */
import L from 'leaflet';
import { useEffect, useRef } from 'react';

import 'leaflet/dist/leaflet.css';

import { CENTRO_PERU, type Coordenadas } from '@/lib/mapa';

const PIN = L.divIcon({
  className: '',
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  html: '<svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C7.6 2 4 5.5 4 9.9 4 15.6 12 22 12 22s8-6.4 8-12.1C20 5.5 16.4 2 12 2z" fill="#f43f5e" stroke="#fff" stroke-width="1.6"/><circle cx="12" cy="10" r="3" fill="#fff"/></svg>',
});

export default function MapaPunto({ punto, onCambiar }: { punto: Coordenadas | null; onCambiar: (p: Coordenadas) => void }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<L.Map | null>(null);
  const marcador = useRef<L.Marker | null>(null);
  const alCambiar = useRef(onCambiar);
  alCambiar.current = onCambiar;
  const inicial = useRef(punto);

  useEffect(() => {
    if (!contenedor.current || mapa.current) return;
    const p = inicial.current;
    const m = L.map(contenedor.current).setView(p ? [p.lat, p.lng] : [CENTRO_PERU.lat, CENTRO_PERU.lng], p ? 16 : 5);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
    }).addTo(m);
    m.on('click', (e: L.LeafletMouseEvent) => alCambiar.current({ lat: e.latlng.lat, lng: e.latlng.wrap().lng }));
    mapa.current = m;
    return () => {
      m.remove();
      mapa.current = null;
      marcador.current = null;
    };
  }, []);

  useEffect(() => {
    const m = mapa.current;
    if (!m) return;
    marcador.current?.remove();
    marcador.current = punto ? L.marker([punto.lat, punto.lng], { icon: PIN }).addTo(m) : null;
  }, [punto]);

  return <div ref={contenedor} className="h-full w-full" role="application" aria-label="Mapa para marcar la ubicación" />;
}
