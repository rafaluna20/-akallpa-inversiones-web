/** Panel del gestor: tipos y textos. Las reglas las aplica Odoo; aquí solo se muestra. */
export interface ResumenGestion {
  id: number;
  nombre: string;
  es_remate: boolean;
  estado: string;
  etapa: string | null;
  revision: 'pendiente' | 'enviado' | 'observado' | 'aprobado';
  publicado: boolean;
  observacion: string;
  capital_objetivo: number;
  capital_aportado: number;
  moneda: string;
  editable: boolean;
}

export interface DatosRemate {
  nombre: string;
  expediente: string;
  juzgado: string;
  partida: string;
  ubicacion: string;
  descripcion: string;
  cargas: string;
  ocupacion: string;
  gastos_si_pierde: string;
  precio_base: number;
  garantia: number;
  reserva: number;
  capital_objetivo: number;
  comision: number;
  fecha_subasta: string;
  fecha_limite: string;
  latitud?: number;
  longitud?: number;
}

export interface Invitado {
  id: number;
  nombre: string;
  aporto: boolean;
}

export interface Archivo {
  id: number;
  nombre: string;
  mimetype: string;
}

export interface Cambio {
  id: number;
  motivo: string;
  resumen: string;
  estado: 'pendiente' | 'aprobado' | 'rechazado';
  respuesta: string;
}

export interface DetalleGestion {
  proyecto: ResumenGestion;
  datos: DatosRemate;
  socios: { nombre: string; aportado: number }[];
  invitados?: Invitado[];
  fotos?: Archivo[];
  documentos?: Archivo[];
  cambios?: Cambio[];
  abierto?: boolean;
  puede_pedir_cambio?: boolean;
  comisiones: { monto: number; estado: 'pendiente' | 'pagada' }[];
}

export const REVISION = {
  pendiente: { texto: 'Sin enviar', tono: 'gris' },
  enviado: { texto: 'En revisión', tono: 'amarillo' },
  observado: { texto: 'Observado', tono: 'rojo' },
  aprobado: { texto: 'Aprobado', tono: 'verde' },
} as const;

export const ESTADO: Record<string, string> = {
  borrador: 'Borrador',
  captando: 'Captando',
  en_ejecucion: 'En ejecución',
  liquidando: 'Liquidando',
  liquidado: 'Liquidado',
  cancelado: 'Cancelado',
};
