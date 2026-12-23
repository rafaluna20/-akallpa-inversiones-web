'use client';

import type { ReactNode } from 'react';

/** Marco de un reporte: en pantalla tiene el botón de imprimir; al imprimir (o guardar como PDF) queda solo el contenido. */
export function Reporte({ titulo, subtitulo, children }: { titulo: string; subtitulo: string; children: ReactNode }) {
  return (
    <article className="reporte space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">{titulo}</h1>
          <p className="text-sm text-slate-400">{subtitulo}</p>
        </div>
        <button type="button" onClick={() => window.print()} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 print:hidden">
          Imprimir o guardar PDF
        </button>
      </header>
      {children}
    </article>
  );
}

export function Tabla({ columnas, filas }: { columnas: string[]; filas: (string | number)[][] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-white/10">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-900/60 text-xs uppercase text-slate-500">
          <tr>{columnas.map((c) => <th key={c} scope="col" className="px-3 py-2">{c}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-white/5 text-slate-200">
          {filas.map((fila, i) => (
            <tr key={i}>{fila.map((celda, j) => <td key={j} className="px-3 py-2">{celda}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
