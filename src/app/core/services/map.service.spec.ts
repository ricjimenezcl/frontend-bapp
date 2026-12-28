import { createProviderPreviewContent, resolveProviderPopupAvatar } from './map.service';

describe('Vista previa de proveedor en mapa', () => {
  it('representa texto no confiable como texto y mantiene la acción', () => {
    const name = '<img src=x onerror=alert(1)>';
    const category = '<svg onload=alert(2)>';
    const action = jasmine.createSpy('viewProfile');
    const content = createProviderPreviewContent({
      business_name: name,
      service_name: category,
      avatar: 'https://example.test/a" onerror="alert(3)',
      rating_avg: 4.5,
      total_reviews: 2,
      distance: 1.2,
      hourly_rate: 1000,
    }, action);
    expect(content.querySelector('.provider-name')?.textContent).toBe(name);
    expect(content.textContent).toContain(category);
    expect(content.querySelectorAll('img').length).toBe(1);
    expect(content.querySelector('svg')).toBeNull();
    expect(content.querySelector('img')?.getAttribute('onerror')).toBeNull();
    expect(content.querySelector('img')?.getAttribute('src')).toBe('assets/images/default-avatar.png');
    expect(content.querySelector('.popup-rating')?.textContent).toContain('4.5(2)');
    (content.querySelector('button') as HTMLButtonElement).click();
    expect(action).toHaveBeenCalledTimes(1);
  });

  it('acepta solo imágenes permitidas y rechaza esquemas o atributos inyectados', () => {
    expect(resolveProviderPopupAvatar('https://example.test/avatar.jpg')).toBe('https://example.test/avatar.jpg');
    expect(resolveProviderPopupAvatar('data:image/png;base64,YQ==')).toBe('data:image/png;base64,YQ==');
    expect(resolveProviderPopupAvatar('YQ==')).toBe('data:image/jpeg;base64,YQ==');
    for (const bad of [
      'javascript:alert(1)', 'data:image/svg+xml;base64,YQ==', 'https://example.test/a" onerror="x',
      'https://user:password@example.test/a', '//example.test/a',
    ]) expect(resolveProviderPopupAvatar(bad)).toBe('assets/images/default-avatar.png');
  });

  it('usa valores alternativos y restaura el avatar si falla una sola vez', () => {
    const content = createProviderPreviewContent({}, () => {});
    expect(content.textContent).toContain('Nuevo');
    expect(content.textContent).toContain('No disponible');
    expect(content.textContent).toContain('A consultar / hora');
    const avatar = content.querySelector('img')!;
    avatar.src = 'https://example.test/inexistente.jpg';
    avatar.dispatchEvent(new Event('error'));
    expect(avatar.getAttribute('src')).toBe('assets/images/default-avatar.png');
    avatar.src = 'https://example.test/otro.jpg';
    avatar.dispatchEvent(new Event('error'));
    expect(avatar.getAttribute('src')).toBe('https://example.test/otro.jpg');
  });
});