/** Respuestas de `/api/inv/reporte/*`. Los cálculos los hace Odoo. */
export interface Cartera {
  inversionista: string;
  moneda: string;
  cerrados: { proyecto_id: number; proyecto: string; capital: number; cobrado: number; ganancia: number; roi: number; meses: number | null; fecha: string }[];
  abiertos: { proyecto_id: number; proyecto: string; capital: number; estado: string }[];
  totales: { capital_cerrado: number; ganancia: number; roi: number | null; tir_anual: number | null; capital_abierto: number };
}

export interface CierreProyecto {
  proyecto: string;
  gestora: string | null;
  moneda: string;
  fecha: string;
  resumen: { capital: number; ventas: number; gastos: number; ajuste: number; utilidad_neta: number; comision_pct: number; comision: number; para_socios: number; total_pagado: number };
  gastos: { categoria: string; monto: number }[];
  socios: { nombre: string; capital: number; ganancia: number; total: number }[];
  vista_gestora: boolean;
}

export interface HistorialGestora {
  gestora: string;
  moneda: string;
  cerrados: { proyecto: string; capital: number; ganancia: number; roi: number; meses: number | null; fecha: string }[];
  totales: { cerrados: number; con_perdida: number; en_curso: number; perdidos: number; capital: number; ganancia: number; roi: number | null };
}

export const porcentaje = (v: number | null) => (v === null ? '—' : `${v.toFixed(2)} %`);
