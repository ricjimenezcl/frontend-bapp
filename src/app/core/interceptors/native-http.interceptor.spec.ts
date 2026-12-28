import { HttpHeaders, HttpRequest } from '@angular/common/http';
import { Capacitor } from '@capacitor/core';
import { firstValueFrom, of } from 'rxjs';
import { nativeHttpInterceptor } from './native-http.interceptor';

describe('nativeHttpInterceptor: registros sin datos sensibles', () => {
  const secret = 'SYNTHETIC_TOKEN_321';
  const email = 'sintetico@example.test';
  let consoles: jasmine.Spy[];

  beforeEach(() => {
    consoles = (['log', 'info', 'debug', 'warn', 'error'] as const)
      .map(method => spyOn(console, method));
    spyOn(Capacitor, 'isNativePlatform').and.returnValue(true);
  });

  function request(): Promise<unknown> {
    const req = new HttpRequest('POST', `https://example.test/auth?token=${secret}`, { email }, {
      headers: new HttpHeaders({ Authorization: `Bearer ${secret}` }),
    });
    return firstValueFrom(nativeHttpInterceptor(req, () => of()));
  }

  function expectNoSensitiveLogs(): void {
    const output = JSON.stringify(consoles.flatMap(spy => spy.calls.allArgs()));
    expect(output).not.toContain(secret);
    expect(output).not.toContain(email);
    expect(output).not.toContain('example.test');
  }

  it('no registra tokens ni URLs en solicitudes exitosas', async () => {
    spyOn(window, 'fetch').and.resolveTo(new Response(JSON.stringify({ email }), {
      status: 200, headers: { 'Content-Type': 'application/json' },
    }));
    await request();
    expectNoSensitiveLogs();
  });

  it('no registra URLs ni respuestas sensibles ante errores HTTP', async () => {
    spyOn(window, 'fetch').and.resolveTo(new Response(JSON.stringify({ secret, email }), {
      status: 422, headers: { 'Content-Type': 'application/json' },
    }));
    await expectAsync(request()).toBeRejected();
    expectNoSensitiveLogs();
  });

  it('no registra detalles sensibles ante errores de red', async () => {
    spyOn(window, 'fetch').and.rejectWith(new Error(`${secret} ${email}`));
    await expectAsync(request()).toBeRejected();
    expectNoSensitiveLogs();
  });
});