import {
  describe,
  it,
  expect,
  beforeEach,
  afterAll,
  vi,
} from 'vitest';

import AxiosMockAdapter from 'axios-mock-adapter';

import {
  apiClient,
  setUnauthorizedHandler,
} from '../../services/apiClient';

import { tokenStorage } from '../../lib/token';

const mock = new AxiosMockAdapter(apiClient);

describe('Integración del cliente HTTP', () => {
  beforeEach(() => {
    mock.reset();
    localStorage.clear();
    setUnauthorizedHandler(null);
  });

  afterAll(() => {
    mock.restore();
    setUnauthorizedHandler(null);
  });

  it('debe enviar el JWT en el encabezado Authorization', async () => {
    tokenStorage.set('jwt-prueba-123');

    let authorization: unknown;

    mock.onGet('/transactions').reply((config) => {
      authorization = config.headers?.Authorization;

      return [200, { success: true }];
    });

    const response = await apiClient.get('/transactions');

    expect(response.status).toBe(200);
    expect(authorization).toBe('Bearer jwt-prueba-123');
  });

  it('debe realizar peticiones sin token cuando no existe una sesión', async () => {
    let authorization: unknown;

    mock.onGet('/public').reply((config) => {
      authorization = config.headers?.Authorization;

      return [200, { success: true }];
    });

    const response = await apiClient.get('/public');

    expect(response.status).toBe(200);
    expect(authorization).toBeUndefined();
  });

  it('debe limpiar el token y notificar cuando recibe un 401', async () => {
    tokenStorage.set('jwt-expirado');

    const unauthorizedHandler = vi.fn();
    setUnauthorizedHandler(unauthorizedHandler);

    mock.onGet('/private').reply(401, {
      message: 'Sesión expirada',
      code: 'UNKNOWN',
    });

    await expect(
      apiClient.get('/private'),
    ).rejects.toMatchObject({
      status: 401,
      message: 'Sesión expirada',
    });

    expect(tokenStorage.get()).toBeNull();
    expect(unauthorizedHandler).toHaveBeenCalledTimes(1);
  });

  it('no debe cerrar la sesión cuando el login devuelve 401', async () => {
    tokenStorage.set('jwt-anterior');

    const unauthorizedHandler = vi.fn();
    setUnauthorizedHandler(unauthorizedHandler);

    mock.onPost('/auth/login').reply(401, {
      message: 'Credenciales incorrectas',
      code: 'UNKNOWN',
    });

    await expect(
      apiClient.post('/auth/login', {
        email: 'usuario@moni.com',
        password: 'incorrecta',
      }),
    ).rejects.toMatchObject({
      status: 401,
      message: 'Credenciales incorrectas',
    });

    expect(tokenStorage.get()).toBe('jwt-anterior');
    expect(unauthorizedHandler).not.toHaveBeenCalled();
  });

  it('no debe cerrar la sesión cuando recibe un error 403', async () => {
    tokenStorage.set('jwt-valido');

    const unauthorizedHandler = vi.fn();
    setUnauthorizedHandler(unauthorizedHandler);

    mock.onGet('/admin').reply(403, {
      message: 'No tienes permisos para acceder',
      code: 'UNKNOWN',
    });

    await expect(
      apiClient.get('/admin'),
    ).rejects.toMatchObject({
      status: 403,
      message: 'No tienes permisos para acceder',
    });

    expect(tokenStorage.get()).toBe('jwt-valido');
    expect(unauthorizedHandler).not.toHaveBeenCalled();
  });
});
