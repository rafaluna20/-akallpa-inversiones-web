import type { Metadata } from 'next';
import Link from 'next/link';

import { Card } from '@/components/ui/primitives';

import { FormularioRegistro } from './FormularioRegistro';

export const metadata: Metadata = { title: 'Solicitar registro' };

export default function RegistroPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Card>
          <h1 className="mb-1 font-display text-2xl font-bold text-white">Solicitar registro</h1>
          <p className="mb-6 text-sm text-slate-400">Elige tu contraseña. Podrás ingresar cuando Akallpa apruebe tu cuenta.</p>
          <FormularioRegistro />
        </Card>
        <p className="mt-6 text-center text-sm">
          <Link href="/login" className="text-blue-400 underline">Ya tengo acceso</Link>
        </p>
      </div>
    </main>
  );
}
