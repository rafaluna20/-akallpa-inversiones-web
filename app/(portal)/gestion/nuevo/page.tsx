import type { Metadata } from 'next';

import { FormularioRemate } from '@/components/gestion/FormulariosGestion';
import { Card, PageTitle } from '@/components/ui/primitives';

export const metadata: Metadata = { title: 'Nuevo remate' };

export default function NuevoRematePage() {
  return (
    <div className="space-y-8">
      <PageTitle titulo="Nuevo remate" subtitulo="Se guarda como borrador. Nadie lo ve hasta que Akallpa lo apruebe y lo publique." />
      <Card><FormularioRemate /></Card>
    </div>
  );
}
