import type { Metadata } from 'next';

import { Historial } from '@/components/reportes/Historial';

export const metadata: Metadata = { title: 'Historial' };

export default function MiHistorialPage() {
  return <Historial />;
}
