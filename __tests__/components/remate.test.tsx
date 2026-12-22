import { render, screen } from '@testing-library/react';

import { RemateEtapas } from '@/components/proyectos/RemateEtapas';
import type { Remate } from '@/lib/types';

const remate: Remate = {
  etapa: 'inscrito',
  etapa_texto: 'Inscrito en la subasta',
  etapas: [
    { codigo: 'preparando', nombre: 'Preparando' },
    { codigo: 'inscrito', nombre: 'Inscrito en la subasta' },
    { codigo: 'ganado', nombre: 'Remate ganado' },
  ],
  fecha_subasta: '2099-01-15',
  precio_base: 80000,
  garantia: 8000,
  reserva: null,
  precio_adjudicacion: null,
  gastos_si_pierde: 'socios',
  ocupacion: 'Sin verificar',
  detalle: { expediente: '00123-2025', juzgado: null, partida: 'P-1', cargas: null },
};

describe('RemateEtapas', () => {
  it('marca la etapa actual y muestra el expediente a quien puede verlo', () => {
    render(<RemateEtapas remate={remate} moneda="PEN" />);
    expect(screen.getByText('Inscrito en la subasta').closest('li')).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText('00123-2025')).toBeInTheDocument();
    expect(screen.getByText('Los gastos se reparten entre los socios')).toBeInTheDocument();
  });

  it('sin permiso no muestra expediente ni partida', () => {
    render(<RemateEtapas remate={{ ...remate, detalle: null }} moneda="PEN" />);
    expect(screen.queryByText('00123-2025')).not.toBeInTheDocument();
    expect(screen.getByText('Datos del expediente reservados')).toBeInTheDocument();
  });
});
