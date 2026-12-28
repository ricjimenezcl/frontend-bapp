import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuthService } from '../../features/auth/services/auth.service';
import { WebSocketService } from './websocket.service';

describe('WebSocketService: privacidad de errores', () => {
  it('no registra contenido en errores de procesamiento de mensajes', () => {
    const logs = (['log', 'info', 'debug', 'warn', 'error'] as const)
      .map(method => spyOn(console, method));
    TestBed.configureTestingModule({ providers: [
      WebSocketService,
      { provide: AuthService, useValue: { getCurrentUserObservable: () => of(null) } },
    ] });
    const service = TestBed.inject(WebSocketService);
    (service as any)._handleUnifiedMessage('mensaje privado sintético inválido');
    const output = JSON.stringify(logs.flatMap(log => log.calls.allArgs()));
    expect(output).not.toContain('mensaje privado sintético inválido');
    expect(console.error).toHaveBeenCalled();
  });
});