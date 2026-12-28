import { TestBed } from '@angular/core/testing';
import { GeoLocationService } from '../../services/geo-location.service';
import { MapboxService } from '../../services/mapbox.service';
import { MapPickerComponent } from './map-picker.component';

describe('MapPickerComponent: privacidad', () => {
  it('emite la ubicación seleccionada sin registrar coordenadas ni dirección', () => {
    const logs = (['log', 'info', 'debug', 'warn', 'error'] as const)
      .map(method => spyOn(console, method));
    TestBed.configureTestingModule({ providers: [
      MapPickerComponent,
      { provide: MapboxService, useValue: {} },
      { provide: GeoLocationService, useValue: {} },
    ] });
    const component = TestBed.inject(MapPickerComponent);
    component.selectedAddress.set('Dirección sintética privada');
    const emit = spyOn(component.locationSelected, 'emit');
    component.confirmLocation();
    expect(emit).toHaveBeenCalledOnceWith(jasmine.objectContaining({ address: 'Dirección sintética privada' }));
    const output = JSON.stringify(logs.flatMap(log => log.calls.allArgs()));
    expect(output).not.toContain('Dirección sintética privada');
    expect(output).not.toContain('-33.4489');
    expect(output).not.toContain('-70.6693');
  });
});