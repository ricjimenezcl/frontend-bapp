/**
 * Normaliza el avatar de un perfil a una URL renderizable en <img>.
 * Acepta URLs http(s), data URIs y base64 "crudo". Devuelve null si no hay avatar.
 */
export function resolveAvatarUrl(raw: string | null | undefined): string | null {
  const value = (raw ?? '').trim();
  if (!value) return null;
  if (value.startsWith('http') || value.startsWith('data:')) return value;
  return `data:image/jpeg;base64,${value}`;
}
