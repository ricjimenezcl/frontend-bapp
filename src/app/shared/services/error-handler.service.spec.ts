import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { ErrorHandlerService } from './error-handler.service';

describe('ErrorHandlerService', () => {
  let service: ErrorHandlerService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ErrorHandlerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('maneja errores sin registrar respuestas o URLs sensibles', () => {
    const errorLog = spyOn(console, 'error');
    const result = service.handleError(new HttpErrorResponse({
      status: 422,
      url: 'https://example.test/?token=synthetic-secret',
      error: { detail: [{ msg: 'dato sintético', input: 'synthetic-secret' }] },
    }));
    expect(result.code).toBe('VALIDATION_ERROR');
    expect(result.message).toBe('dato sintético');
    expect(JSON.stringify(errorLog.calls.allArgs())).not.toContain('synthetic-secret');
    expect(JSON.stringify(errorLog.calls.allArgs())).not.toContain('dato sintético');
  });
});
