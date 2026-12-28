/** Evaluación local sin lecturas, escrituras ni registro de credenciales. */
export interface LegacyCredentialCandidate {
  source: string;
  accessToken?: string | null;
  refreshToken?: string | null;
}

export interface LegacyCredentialAssessment {
  state: 'empty' | 'consistent' | 'conflict';
  accessSources: string[];
  refreshSources: string[];
  conflictingFields: Array<'accessToken' | 'refreshToken'>;
}

/**
 * Detecta copias divergentes antes de proponer una migración. No devuelve
 * valores de credenciales y no determina su vigencia o pertenencia.
 * No está conectado al inicio de sesión ni ejecuta migraciones.
 */
export function assessLegacyCredentials(candidates: readonly LegacyCredentialCandidate[]): LegacyCredentialAssessment {
  const access = candidates.filter(candidate => typeof candidate.accessToken === 'string' && candidate.accessToken.length > 0);
  const refresh = candidates.filter(candidate => typeof candidate.refreshToken === 'string' && candidate.refreshToken.length > 0);
  const conflictingFields: LegacyCredentialAssessment['conflictingFields'] = [];
  if (new Set(access.map(candidate => candidate.accessToken)).size > 1) conflictingFields.push('accessToken');
  if (new Set(refresh.map(candidate => candidate.refreshToken)).size > 1) conflictingFields.push('refreshToken');
  return {
    state: conflictingFields.length ? 'conflict' : access.length ? 'consistent' : refresh.length ? 'conflict' : 'empty',
    accessSources: [...new Set(access.map(candidate => candidate.source))],
    refreshSources: [...new Set(refresh.map(candidate => candidate.source))],
    conflictingFields,
  };
}