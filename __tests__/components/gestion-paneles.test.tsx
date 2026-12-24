import { render, screen } from '@testing-library/react';

jest.mock('@/app/actions/gestion', () => ({}));
jest.mock('react-dom', () => ({
  ...jest.requireActual('react-dom'),
  useFormState: (_a: unknown, inicial: unknown) => [inicial, jest.fn()],
  useFormStatus: () => ({ pending: false }),
}));

import { Archivos, Invitados } from '@/components/gestion/PanelesGestion';

describe('Invitados', () => {
  test('no deja quitar a quien ya aportó', () => {
    render(<Invitados id={1} abierto invitados={[{ id: 2, nombre: 'Ana', aporto: true }, { id: 3, nombre: 'Beto', aporto: false }]} />);
    expect(screen.queryByRole('button', { name: 'Quitar a Ana' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Quitar a Beto' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Invitar' })).toBeInTheDocument();
  });

  test('con el proyecto cerrado solo se lee', () => {
    render(<Invitados id={1} abierto={false} invitados={[{ id: 3, nombre: 'Beto', aporto: false }]} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('Archivos', () => {
  test('enlaza el documento por la ruta autenticada y respeta los permisos', () => {
    render(<Archivos id={4} tipo="documento" archivos={[{ id: 9, nombre: 'partida.pdf', mimetype: 'application/pdf' }]} puedeSubir={false} puedeQuitar={false} />);
    expect(screen.getByRole('link', { name: 'partida.pdf' })).toHaveAttribute('href', '/api/gestion-archivo?proyecto=4&archivo=9');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
