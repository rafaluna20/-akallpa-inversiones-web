/**
 * @jest-environment node
 */
import { enviarRevisionAction, guardarRemateAction } from '@/app/actions/gestion';
import { llamarAutenticado } from '@/lib/auth';

jest.mock('next/cache', () => ({ revalidatePath: jest.fn() }));
jest.mock('next/navigation', () => ({ redirect: jest.fn() }));
jest.mock('@/lib/auth', () => ({ llamarAutenticado: jest.fn() }));

const llamarMock = llamarAutenticado as jest.MockedFunction<typeof llamarAutenticado>;

function formulario(datos: Record<string, string>) {
  const f = new FormData();
  Object.entries({ nombre: 'Remate', partida: 'P-1', comision: '15', ...datos }).forEach(([k, v]) => f.set(k, v));
  return f;
}
beforeEach(() => jest.clearAllMocks());

test('envía los montos como número y los vacíos como 0', async () => {
  llamarMock.mockResolvedValue({ success: true, id: 7 } as never);
  await guardarRemateAction({}, formulario({ precio_base: '800,50' }));
  const [ruta, params] = llamarMock.mock.calls[0] as [string, { datos: Record<string, unknown> }];
  expect(ruta).toBe('gestora/proyecto/guardar');
  expect(params.datos).toMatchObject({ precio_base: 800.5, garantia: 0, comision: 15 });
});

test.each([[{ precio_base: '1,000.00' }], [{ comision: '25' }], [{ nombre: '' }], [{ partida: '' }]])(
  'no llama a Odoo con datos inválidos %p',
  async (datos) => {
    const r = await guardarRemateAction({}, formulario(datos as Record<string, string>));
    expect(r.error).toBeTruthy();
    expect(llamarMock).not.toHaveBeenCalled();
  },
);

test('muestra la regla de negocio tal como la redacta Odoo', async () => {
  llamarMock.mockResolvedValue({ success: false, code: 'negocio', error: 'La partida ya está en otro proyecto.' } as never);
  expect((await enviarRevisionAction({}, formulario({ id: '7' }))).error).toBe('La partida ya está en otro proyecto.');
});
