
import { describe, it, expect, beforeEach } from 'vitest';
import { tokenStorage } from '../../lib/token';

describe('tokenStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('debe guardar y recuperar un token', () => {
    tokenStorage.set('token-prueba-123');

    expect(tokenStorage.get()).toBe('token-prueba-123');
  });

  it('debe eliminar el token almacenado', () => {
    tokenStorage.set('token-prueba-123');

    tokenStorage.clear();

    expect(tokenStorage.get()).toBeNull();
  });

  it('debe retornar null cuando no existe un token', () => {
    expect(tokenStorage.get()).toBeNull();
  });
});
