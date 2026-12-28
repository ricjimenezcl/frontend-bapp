import { assessLegacyCredentials } from './legacy-credential-assessment';

describe('Evaluación de credenciales legadas', () => {
  it('no propone migración cuando no existen credenciales', () => {
    expect(assessLegacyCredentials([]).state).toBe('empty');
  });

  it('detecta copias coincidentes sin devolver valores', () => {
    const result = assessLegacyCredentials([
      { source: 'a', accessToken: 'SYNTHETIC_ACCESS', refreshToken: 'SYNTHETIC_REFRESH' },
      { source: 'b', accessToken: 'SYNTHETIC_ACCESS' },
    ]);
    expect(result.state).toBe('consistent');
    expect(result.accessSources).toEqual(['a', 'b']);
    expect(JSON.stringify(result)).not.toContain('SYNTHETIC_ACCESS');
    expect(JSON.stringify(result)).not.toContain('SYNTHETIC_REFRESH');
  });

  it('no selecciona automáticamente credenciales divergentes', () => {
    const result = assessLegacyCredentials([
      { source: 'a', accessToken: 'SYNTHETIC_OLD', refreshToken: 'SYNTHETIC_REFRESH_1' },
      { source: 'b', accessToken: 'SYNTHETIC_NEW', refreshToken: 'SYNTHETIC_REFRESH_2' },
    ]);
    expect(result.state).toBe('conflict');
    expect(result.conflictingFields).toEqual(['accessToken', 'refreshToken']);
  });

  it('no considera migrable un refresh aislado', () => {
    expect(assessLegacyCredentials([{ source: 'a', refreshToken: 'SYNTHETIC_REFRESH' }]).state).toBe('conflict');
  });
});