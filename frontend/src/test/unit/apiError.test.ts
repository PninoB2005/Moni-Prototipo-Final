
import { describe, it, expect, vi, afterEach } from 'vitest';
import axios from 'axios';
import { ApiError, toApiError } from '../../lib/apiError';

describe('toApiError', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('debe conservar un ApiError existente', () => {
    const original = new ApiError('Error de validación', 'UNKNOWN', 400);

    expect(toApiError(original)).toBe(original);
  });

  it('debe convertir un error inesperado', () => {
    const result = toApiError(new Error('Error interno'));

    expect(result).toBeInstanceOf(ApiError);
    expect(result.code).toBe('UNKNOWN');
    expect(result.status).toBe(0);
  });

  it('debe normalizar una respuesta HTTP de Axios', () => {
    vi.spyOn(axios, 'isAxiosError').mockReturnValue(true);

    const error = {
      response: {
        status: 422,
        data: {
          message: 'Datos inválidos',
          code: 'UNKNOWN',
          details: [],
        },
      },
    };

    const result = toApiError(error);

    expect(result.message).toBe('Datos inválidos');
    expect(result.status).toBe(422);
  });

  it('debe utilizar un mensaje predeterminado si la respuesta no contiene message', () => {
    vi.spyOn(axios, 'isAxiosError').mockReturnValue(true);

    const result = toApiError({
      response: {
        status: 500,
        data: {},
      },
    });

    expect(result.message).toBe(
      'Ocurrió un error al procesar la solicitud.',
    );
    expect(result.status).toBe(500);
  });

  it('debe conservar los detalles de validación de Axios', () => {
    vi.spyOn(axios, 'isAxiosError').mockReturnValue(true);

    const details = [
      { field: 'amount', message: 'El valor debe ser positivo' },
    ];

    const result = toApiError({
      response: {
        status: 422,
        data: {
          message: 'Error de validación',
          code: 'UNKNOWN',
          details,
        },
      },
    });

    expect(result.details).toEqual(details);
  });

  it('debe utilizar details vacío cuando la respuesta no los incluye', () => {
    vi.spyOn(axios, 'isAxiosError').mockReturnValue(true);

    const result = toApiError({
      response: {
        status: 400,
        data: {
          message: 'Solicitud inválida',
        },
      },
    });

    expect(result.details).toEqual([]);
  });

  it('debe identificar errores de conexión', () => {
    vi.spyOn(axios, 'isAxiosError').mockReturnValue(true);

    const result = toApiError({
      response: undefined,
    });

    expect(result.code).toBe('NETWORK_ERROR');
    expect(result.status).toBe(0);
    expect(result.message).toContain('No se pudo conectar');
  });
});
