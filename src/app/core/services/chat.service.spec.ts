import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuthService } from '../../features/auth/services/auth.service';
import { ChatService } from './chat.service';

describe('ChatService: privacidad de errores', () => {
  it('propaga errores sin registrar contenido o identificadores de mensajes', () => {
    const log = spyOn(console, 'error');
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(), provideHttpClientTesting(),
      { provide: AuthService, useValue: { getCurrentUserObservable: () => of(null) } },
    ] });
    const service = TestBed.inject(ChatService);
    const http = TestBed.inject(HttpTestingController);
    let status: number | undefined;
    service.getMessages(926142).subscribe({ error: error => { status = error.status; } });
    http.expectOne(req => req.url.includes('/conversations/926142/messages')).flush(
      { detail: 'Mensaje confidencial sintético' }, { status: 422, statusText: 'Invalid' },
    );
    const output = JSON.stringify(log.calls.allArgs());
    expect(status).toBe(422);
    expect(output).not.toContain('926142');
    expect(output).not.toContain('Mensaje confidencial sintético');
    http.verify();
  });
});

describe('ChatService: identidad del detalle', () => {
  it('conserva users.id del proveedor aunque provider_id pertenezca a otra tabla', () => {
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(), provideHttpClientTesting(),
      { provide: AuthService, useValue: { getCurrentUserObservable: () => of({ id: 12 }) } },
    ] });
    const service = TestBed.inject(ChatService);
    const http = TestBed.inject(HttpTestingController);
    let client: number | undefined;
    let provider: number | undefined;
    let providerRecord: number | undefined;
    service.getConversation(7).subscribe(value => {
      client = value.client?.id;
      provider = value.provider?.id;
      providerRecord = value.providerId;
    });
    http.expectOne(req => req.url.endsWith('/chat/conversations/7')).flush({
      id: 7, client_id: 12, provider_id: 99,
      started_at: '2026-01-01', created_at: '2026-01-01', updated_at: '2026-01-01',
      client: { id: 12, email: 'cliente@example.test', role: 'CLIENT', status: 'ACTIVE' },
      provider: { id: 34, email: 'proveedor@example.test', role: 'PROVIDER', status: 'ACTIVE' },
      messages: []
    });
    expect(client).toBe(12);
    expect(provider).toBe(34);
    expect(providerRecord).toBe(99);
    http.verify();
  });
});