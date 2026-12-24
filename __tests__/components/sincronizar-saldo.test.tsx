import { act, render, screen, waitFor } from '@testing-library/react';

import { SincronizarSaldo } from '@/components/cuenta/SincronizarSaldo';
import { sincronizarSaldoAction } from '@/app/actions/operaciones';

let ruta = '/';
const refresh = jest.fn();
const router = { refresh };
jest.mock('next/navigation', () => ({ usePathname: () => ruta, useRouter: () => router }));
jest.mock('@/app/actions/operaciones', () => ({ sincronizarSaldoAction: jest.fn() }));

const accion = sincronizarSaldoAction as jest.MockedFunction<typeof sincronizarSaldoAction>;
const volver = () => act(async () => void document.dispatchEvent(new Event('visibilitychange')));

beforeEach(() => {
  jest.clearAllMocks();
  ruta = '/';
  accion.mockResolvedValue({ acreditado: 0, texto: '' });
});
afterEach(() => jest.useRealTimers());

test('al abrir Inicio lee el banco; si no hay nada nuevo no molesta', async () => {
  render(<SincronizarSaldo />);
  await waitFor(() => expect(accion).toHaveBeenCalledTimes(1));
  expect(refresh).not.toHaveBeenCalled();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('si entró un depósito, avisa y refresca la pantalla', async () => {
  accion.mockResolvedValue({ acreditado: 500, texto: 'Se acreditaron S/ 500.00 a tu saldo.' });
  render(<SincronizarSaldo />);
  expect(await screen.findByRole('status')).toHaveTextContent('500.00');
  expect(refresh).toHaveBeenCalled();
});

test('en otras pantallas no lee al entrar', async () => {
  ruta = '/mapa';
  render(<SincronizarSaldo />);
  await act(async () => {});
  expect(accion).not.toHaveBeenCalled();
});

test('al volver a la pestaña lee y refresca, sin repetir antes de 10 segundos', async () => {
  jest.useFakeTimers();
  ruta = '/mapa';
  render(<SincronizarSaldo />);
  await volver();
  await volver();
  expect(accion).toHaveBeenCalledTimes(1);
  expect(refresh).toHaveBeenCalledTimes(1);
  jest.advanceTimersByTime(10_001);
  await volver();
  expect(accion).toHaveBeenCalledTimes(2);
});

test('si la lectura falla no rompe la pantalla', async () => {
  accion.mockRejectedValue(new Error('red'));
  render(<SincronizarSaldo />);
  await waitFor(() => expect(accion).toHaveBeenCalled());
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});
