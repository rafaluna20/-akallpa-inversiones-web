import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Historial } from '@/components/reportes/Historial';

export const metadata: Metadata = { title: 'Historial de la gestora' };

export default function HistorialGestoraPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  return <Historial proyectoId={id} />;
}
