/**
 * Ruta de la pestaña de perfil según el rol del usuario autenticado.
 * Las páginas compartidas (ayuda, idiomas, compras) la usan para volver al perfil correcto.
 */
export function profileRouteFor(role?: string | null): string {
  return (role ?? '').toUpperCase() === 'PROVIDER'
    ? '/provider/tabs/profile'
    : '/client/tabs/profile';
}
