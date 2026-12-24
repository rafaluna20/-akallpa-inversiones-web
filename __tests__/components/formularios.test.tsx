import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { ActualizarDepositosForm, AporteForm, LoginForm, RetiroForm } from '@/components/cuenta/Formularios';

// React 18 estable no incluye useFormState/useFormStatus: Next las provee en tiempo de ejecución. Aquí se simulan.
let estadoSimulado: { ok?: boolean; error?: string; mensaje?: string } = {};
jest.mock('react-dom', () => ({
  ...jest.requireActual('react-dom'),
  useFormState: (_accion: unknown, inicial: unknown) => [estadoSimulado ?? inicial, jest.fn()],
  useFormStatus: () => ({ pending: false }),
}));
jest.mock('@/app/actions/auth', () => ({ loginAction: jest.fn() }));
jest.mock('@/app/actions/operaciones', () => ({
  crearAporteAction: jest.fn(),
  crearRetiroAction: jest.fn(),
  actualizarDepositosAction: jest.fn(),
}));
jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, prefetch: _prefetch, ...resto }: { href: string; children: React.ReactNode; prefetch?: boolean }) => (
    <a href={href} {...resto}>
      {children}
    </a>
  ),
}));

const FORMATO_LLAVE = /^[A-Za-z0-9_-]{8,64}$/;

beforeEach(() => {
  estadoSimulado = {};
});

describe('LoginForm', () => {
  test('tiene campos con etiqueta, autocompletado correcto y muestra el error del servidor', () => {
    estadoSimulado = { error: 'Correo o contraseña incorrectos.' };
    render(<LoginForm />);
    expect(screen.getByLabelText('Correo electrónico')).toHaveAttribute('autocomplete', 'username');
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('type', 'password');
    expect(screen.getByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos.');
    expect(screen.getByRole('button', { name: 'Ingresar' })).toBeEnabled();
  });
  test('sin error no muestra alerta', () => {
    render(<LoginForm />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('AporteForm', () => {
  const props = { proyectoId: 7, moneda: 'PEN', saldoDisponible: 1500, faltante: 60000 };

  test('genera una llave de idempotencia válida y envía el proyecto', async () => {
    const { container } = render(<AporteForm {...props} />);
    await waitFor(() => expect((container.querySelector('input[name="llave"]') as HTMLInputElement).value).toMatch(FORMATO_LLAVE));
    expect((container.querySelector('input[name="proyectoId"]') as HTMLInputElement).value).toBe('7');
  });

  test('muestra saldo disponible y lo que falta captar', () => {
    render(<AporteForm {...props} />);
    expect(screen.getByText(/Saldo disponible/)).toHaveTextContent(/1[\s., ]?500/);
    expect(screen.getByText(/Falta captar/)).toBeInTheDocument();
  });

  test('cada formulario montado tiene su propia llave (dos solicitudes no comparten llave)', async () => {
    const a = render(<AporteForm {...props} />);
    const b = render(<AporteForm {...props} />);
    await waitFor(() => expect((a.container.querySelector('input[name="llave"]') as HTMLInputElement).value).not.toBe(''));
    const la = (a.container.querySelector('input[name="llave"]') as HTMLInputElement).value;
    const lb = (b.container.querySelector('input[name="llave"]') as HTMLInputElement).value;
    expect(la).not.toBe(lb);
  });

  const escribir = (texto: string) => fireEvent.change(screen.getByLabelText(/Monto a aportar/), { target: { value: texto } });
  const continuar = () => fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));

  test('no envía sin revisar: primero muestra el monto y el saldo que quedará', () => {
    const { container } = render(<AporteForm {...props} />);
    expect(screen.queryByRole('button', { name: 'Confirmar aporte' })).not.toBeInTheDocument();
    expect(container.querySelector('button[type="submit"]')).toBeNull();
    escribir('300');
    continuar();
    const resumen = screen.getByRole('region', { name: 'Confirma tu aporte' });
    expect(resumen).toHaveTextContent(/300[.,]00/);
    expect(resumen).toHaveTextContent(/1[\s.,\u00a0]?200[.,]00/);
    expect(screen.getByRole('button', { name: 'Confirmar aporte' })).toHaveAttribute('type', 'submit');
    expect((container.querySelector('input[name="monto"]') as HTMLInputElement).value).toBe('300');
  });

  test('Enter revisa el monto, no lo envía', () => {
    render(<AporteForm {...props} />);
    escribir('300');
    const noPrevenido = fireEvent.keyDown(screen.getByLabelText(/Monto a aportar/), { key: 'Enter' });
    expect(noPrevenido).toBe(false);
    expect(screen.getByRole('button', { name: 'Confirmar aporte' })).toBeInTheDocument();
  });

  test('el segundo clic de un doble clic no confirma', () => {
    render(<AporteForm {...props} />);
    escribir('300');
    continuar();
    const boton = screen.getByRole('button', { name: 'Confirmar aporte' });
    expect(fireEvent.click(boton, { detail: 2 })).toBe(false);
  });

  test.each([
    ['abc', /monto válido/],
    ['0', /monto válido/],
    ['1500,01', /saldo suficiente/],
  ])('con %s no deja continuar', (texto, mensaje) => {
    render(<AporteForm {...props} />);
    escribir(texto);
    continuar();
    expect(screen.getByRole('alert')).toHaveTextContent(mensaje);
    expect(screen.queryByRole('button', { name: 'Confirmar aporte' })).not.toBeInTheDocument();
  });

  test('no deja pasar de lo que falta captar', () => {
    render(<AporteForm {...props} faltante={100} />);
    escribir('101');
    continuar();
    expect(screen.getByRole('alert')).toHaveTextContent(/falta por captar/);
  });

  test('muestra el error devuelto por la acción', () => {
    estadoSimulado = { error: 'Tu identidad aún no está verificada.' };
    render(<AporteForm {...props} />);
    expect(screen.getByRole('alert')).toHaveTextContent('identidad');
  });

  test('la llave no cambia mientras el formulario sigue abierto', async () => {
    const { container, rerender } = render(<AporteForm {...props} />);
    const llave = () => (container.querySelector('input[name="llave"]') as HTMLInputElement).value;
    await waitFor(() => expect(llave()).not.toBe(''));
    const antes = llave();
    estadoSimulado = { error: 'Se cortó la conexión.' };
    rerender(<AporteForm {...props} />);
    expect(llave()).toBe(antes);
  });
});

describe('RetiroForm', () => {
  test('sin cuenta de destino verificada no ofrece el formulario', () => {
    render(<RetiroForm moneda="PEN" saldoDisponible={100} tieneCuentaDestino={false} />);
    expect(screen.getByRole('alert')).toHaveTextContent(/cuenta de destino verificada/);
    expect(screen.queryByRole('button', { name: /Solicitar retiro/ })).not.toBeInTheDocument();
  });

  test('con cuenta de destino, pide solo el monto (el destino nunca lo elige el usuario)', async () => {
    const { container } = render(<RetiroForm moneda="PEN" saldoDisponible={100} tieneCuentaDestino />);
    expect(screen.getByLabelText(/Monto a retirar/)).toBeInTheDocument();
    const nombres = Array.from(container.querySelectorAll('input')).map((i) => i.getAttribute('name'));
    expect(nombres.sort()).toEqual(['llave', 'monto']);
    await waitFor(() => expect((container.querySelector('input[name="llave"]') as HTMLInputElement).value).toMatch(FORMATO_LLAVE));
  });
});

describe('ActualizarDepositosForm', () => {
  test('ofrece el botón "Ya deposité" y muestra el resultado devuelto por la acción', () => {
    render(<ActualizarDepositosForm />);
    expect(screen.getByRole('button', { name: /Ya deposité/ })).toBeEnabled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  test('muestra el éxito y el error del servidor', () => {
    estadoSimulado = { ok: true, mensaje: 'Se acreditaron S/ 500.00.' };
    const { unmount } = render(<ActualizarDepositosForm />);
    expect(screen.getByRole('status')).toHaveTextContent('Se acreditaron');
    unmount();
    estadoSimulado = { error: 'El servicio no está disponible.' };
    render(<ActualizarDepositosForm />);
    expect(screen.getByRole('alert')).toHaveTextContent('no está disponible');
  });
});
