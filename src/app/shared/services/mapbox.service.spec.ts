import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { MapboxService } from './mapbox.service';

describe('MapboxService', () => {
  let service: MapboxService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(MapboxService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('no registra coordenadas ni detalles sensibles de errores o caché', () => {
    const logs = (['log', 'info', 'debug', 'warn', 'error'] as const)
      .map(method => spyOn(console, method));
    const http = TestBed.inject(HttpTestingController);
    const lat = 12.3456;
    const lng = -65.4321;

    service.reverseGeocode(lng, lat).subscribe();
    http.expectOne(req => req.url.includes('/reverse')).flush({ display_name: 'Dirección sintética' });
    service.reverseGeocode(lng, lat).subscribe();
    service.reverseGeocode(lng - 1, lat).subscribe();
    http.expectOne(req => req.url.includes('/reverse')).flush(
      { detail: 'Dirección sintética' }, { status: 500, statusText: 'Error' },
    );

    const output = JSON.stringify(logs.flatMap(log => log.calls.allArgs()));
    expect(output).not.toContain(String(lat));
    expect(output).not.toContain(String(lng));
    expect(output).not.toContain('Dirección sintética');
    http.verify();
  });
});
