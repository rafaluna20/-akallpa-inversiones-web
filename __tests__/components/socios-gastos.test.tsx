import { render, screen } from '@testing-library/react';

import { ListaGastos, ListaSocios } from '@/components/proyectos/SociosYGastos';

const gastos = {
  total: 700,
  total_sin_adjudicacion: 500,
  lineas: [
    { id: 1, fecha: '2026-12-01', categoria: 'Aranceles', concepto: 'Tasa', tercero: '', monto: 500, move_id: 9 },
    { id: 2, fecha: '2026-12-02', categoria: null, concepto: 'Saldo', tercero: '', monto: 200, move_id: null },
  ],
};

describe('ListaSocios', () => {
  test('muestra nombre, monto y porcentaje y marca la fila propia', () => {
    render(<ListaSocios moneda="PEN" socios={[{ nombre: 'Ana', monto: 3000, porcentaje: 75, yo: false }, { nombre: 'Beto', monto: 1000, porcentaje: 25, yo: true }]} />);
    expect(screen.getByText('Ana')).toBeInTheDocument();
    expect(screen.getByText('Tú').closest('p')).toHaveTextContent('Beto');
  });
});

describe('ListaGastos', () => {
  test('enlaza el comprobante solo cuando existe y descuenta la reserva sin la adjudicación', () => {
    render(<ListaGastos proyectoId={4} gastos={gastos} moneda="PEN" porcentaje={50} reserva={800} />);
    expect(screen.getByRole('link', { name: 'Ver comprobante' })).toHaveAttribute('href', '/api/comprobante-gasto?proyecto=4&move=9');
    expect(screen.getByText('Sin comprobante')).toBeInTheDocument();
    expect(screen.getByText(/queda/).nextElementSibling).toHaveTextContent('300');
    expect(screen.getByText('Según tu porcentaje').nextElementSibling).toHaveTextContent('350');
  });

  test('sin gastos lo dice', () => {
    render(<ListaGastos proyectoId={4} gastos={{ total: 0, total_sin_adjudicacion: 0, lineas: [] }} moneda="PEN" porcentaje={50} reserva={null} />);
    expect(screen.getByText('Todavía no hay gastos registrados')).toBeInTheDocument();
  });
});
