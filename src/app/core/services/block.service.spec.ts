import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { BlockService } from './block.service';

describe('BlockService', () => {
  let service: BlockService;
  let http: HttpTestingController;
  const url = `${environment.apiUrl}/blocks`;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(BlockService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('consulta solo los bloqueos propios', () => {
    let result: unknown;
    service.listOwn().subscribe(value => result = value);
    const request = http.expectOne(url);
    expect(request.request.method).toBe('GET');
    request.flush([{ user_id: 77, created_at: '2026-01-01T00:00:00Z' }]);
    expect(result).toEqual([{ user_id: 77, created_at: '2026-01-01T00:00:00Z' }]);
  });

  it('bloquea y desbloquea con respuesta 204', () => {
    let done = 0;
    service.block(77).subscribe(() => done++);
    const post = http.expectOne(`${url}/77`);
    expect(post.request.method).toBe('POST');
    post.flush(null, { status: 204, statusText: 'No Content' });
    service.unblock(77).subscribe(() => done++);
    const remove = http.expectOne(`${url}/77`);
    expect(remove.request.method).toBe('DELETE');
    remove.flush(null, { status: 204, statusText: 'No Content' });
    expect(done).toBe(2);
  });

  it('propaga errores sin simular éxito', () => {
    let status = 0;
    service.block(77).subscribe({ error: error => status = error.status });
    http.expectOne(`${url}/77`).flush({}, { status: 500, statusText: 'Error' });
    expect(status).toBe(500);
  });
});