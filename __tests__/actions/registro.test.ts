/**
 * @jest-environment node
 */
import { registroAction } from '@/app/actions/registro';
import { llamar } from '@/lib/odoo';

jest.mock('@/lib/odoo', () => ({ llamar: jest.fn() }));
const llamarMock = llamar as jest.MockedFunction<typeof llamar>;

function formulario(cambios: Record<string, string> = {}) {
  const f = new FormData();
  Object.entries({ nombre: 'Persona Nueva', email: 'n@example.com', documento: '45678912', acepta_datos: 'on',
    password: 'Clave-Larga-2026', password2: 'Clave-Larga-2026', ...cambios })
    .forEach(([k, v]) => f.set(k, v));
  return f;
}
beforeEach(() => jest.clearAllMocks());

test('envía la solicitud sin token y muestra la respuesta', async () => {
  llamarMock.mockResolvedValue({ success: true, mensaje: 'Recibida' } as never);
  expect(await registroAction({}, formulario())).toEqual({ ok: true, mensaje: 'Recibida' });
  expect(llamarMock.mock.calls[0]).toHaveLength(2);
});

test.each([[{ email: 'x' }], [{ documento: '1' }], [{ acepta_datos: '' }], [{ nombre: '' }], [{ password: 'corta', password2: 'corta' }],
  [{ password2: 'Otra-Clave-2026' }]])(
  'no llama a Odoo con datos inválidos %p',
  async (cambios) => {
    expect((await registroAction({}, formulario(cambios as Record<string, string>))).error).toBeTruthy();
    expect(llamarMock).not.toHaveBeenCalled();
  },
);
