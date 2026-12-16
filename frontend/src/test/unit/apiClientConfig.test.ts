import { describe, it, expect, vi } from 'vitest';


describe('Configuración del cliente HTTP', () => {
  it('debe utilizar la URL alternativa cuando VITE_API_URL no está definida', async () => {
    vi.resetModules();

    vi.stubEnv('VITE_API_URL', undefined);

    const { apiClient } = await import('../../services/apiClient');

    expect(apiClient.defaults.baseURL).toBe(
      'http://127.0.0.1:8000/api/v1',
    );

    vi.unstubAllEnvs();
    vi.resetModules();
  });
});
