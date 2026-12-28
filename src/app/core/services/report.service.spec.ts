import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { ReportedEntityType, ReportResponse, ReportStatus, ReportType } from '../models/report.model';
import { ReportService } from './report.service';

describe('ReportService: denuncias simuladas', () => {
  let service: ReportService;
  let http: HttpTestingController;
  const base = `${environment.apiUrl}/reports`;
  const report: ReportResponse = {
    id: 8, report_type: ReportType.HARASSMENT, reported_entity_type: ReportedEntityType.USER,
    reported_entity_id: 42, reported_user_id: 42, reporter_id: 1,
    status: ReportStatus.PENDING, created_at: '2026-01-01T00:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ReportService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('envía el ID de usuario canónico y actualiza la lista solo tras el éxito', () => {
    let received: ReportResponse | undefined;
    service.reportUser(42, ReportType.HARASSMENT, 'Descripción de prueba').subscribe(value => received = value);
    const request = http.expectOne(base);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      report_type: ReportType.HARASSMENT, reported_entity_type: ReportedEntityType.USER,
      reported_entity_id: 42, reported_user_id: 42, description: 'Descripción de prueba', evidence_urls: undefined,
    });
    expect(service.myReports()).toEqual([]);
    request.flush(report, { status: 201, statusText: 'Created' });
    expect(received).toEqual(report);
    const refresh = http.expectOne(`${base}/me`);
    expect(refresh.request.method).toBe('GET');
    refresh.flush([report]);
    expect(service.hasReportedUser(42)).toBeTrue();
    expect(service.getPendingReportsCount()).toBe(1);
    expect(service.isLoading()).toBeFalse();
  });

  for (const status of [400, 429, 500]) {
    it(`propaga error ${status} sin crear reporte ni refrescar`, () => {
      let errorStatus: number | undefined;
      service.reportUser(42, ReportType.HARASSMENT).subscribe({ error: error => errorStatus = error.status });
      http.expectOne(base).flush({ detail: 'error sintético' }, { status, statusText: 'Error' });
      expect(errorStatus).toBe(status);
      expect(service.isLoading()).toBeFalse();
      expect(service.myReports()).toEqual([]);
      http.expectNone(`${base}/me`);
    });
  }

  it('solicita solo el detalle indicado y propaga autorización denegada', () => {
    let status: number | undefined;
    service.getReportById(8).subscribe({ error: error => status = error.status });
    http.expectOne(`${base}/8`).flush({}, { status: 403, statusText: 'Forbidden' });
    expect(status).toBe(403);
  });
});
