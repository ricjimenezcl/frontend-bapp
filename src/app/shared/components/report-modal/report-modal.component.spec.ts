import { TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { ModalController, ToastController } from '@ionic/angular/standalone';
import { of, Subject, throwError } from 'rxjs';
import { ReportService } from '../../../core/services/report.service';
import { ReportedEntityType, ReportType } from '../../../core/models/report.model';
import { ContentFilterService } from '../../services/content-filter.service';
import { ReportModalComponent } from './report-modal.component';

describe('ReportModalComponent: denuncias', () => {
  let component: ReportModalComponent;
  let validation: Subject<any>;
  let reports: jasmine.SpyObj<ReportService>;
  let dismiss: jasmine.Spy;
  let notices: string[];

  beforeEach(() => {
    validation = new Subject<any>();
    reports = jasmine.createSpyObj('ReportService', ['createReport']);
    reports.createReport.and.returnValue(of({} as any));
    dismiss = jasmine.createSpy('dismiss').and.resolveTo(true);
    notices = [];
    TestBed.configureTestingModule({ providers: [
      FormBuilder,
      { provide: ReportService, useValue: reports },
      { provide: ContentFilterService, useValue: { validateText: () => validation } },
      { provide: ModalController, useValue: { dismiss } },
      { provide: ToastController, useValue: { create: async ({ message }: { message: string }) => ({ present: async () => { notices.push(message); } }) } },
    ] });
    component = TestBed.runInInjectionContext(() => new ReportModalComponent());
    component.entityType = ReportedEntityType.USER;
    component.entityId = 42;
    component.userId = 42;
    component.ngOnInit();
    component.reportForm.patchValue({ reportType: ReportType.HARASSMENT, description: 'Texto de prueba' });
  });

  it('solo envía una denuncia si se pulsa dos veces durante la validación', async () => {
    const first = component.submitReport();
    const second = component.submitReport();
    validation.next({ blocked: false });
    await Promise.all([first, second]);
    expect(reports.createReport).toHaveBeenCalledTimes(1);
    expect(reports.createReport).toHaveBeenCalledWith({
      report_type: ReportType.HARASSMENT, reported_entity_type: ReportedEntityType.USER,
      reported_entity_id: 42, reported_user_id: 42, description: 'Texto de prueba',
    });
  });

  it('no envía ni cierra el modal cuando la validación bloquea el contenido', async () => {
    const pending = component.submitReport();
    validation.next({ blocked: true });
    await pending;
    expect(reports.createReport).not.toHaveBeenCalled();
    expect(dismiss).not.toHaveBeenCalled();
    expect(component.contentError).toContain('lenguaje no permitido');
  });

  it('no envía si se cancela durante la validación', async () => {
    const pending = component.submitReport();
    component.dismiss();
    validation.next({ blocked: false });
    await pending;
    expect(dismiss).toHaveBeenCalledOnceWith({ success: false });
    expect(reports.createReport).not.toHaveBeenCalled();
  });

  it('no envía si el modal se destruye durante la validación', async () => {
    const pending = component.submitReport();
    component.ngOnDestroy();
    validation.next({ blocked: false });
    await pending;
    expect(reports.createReport).not.toHaveBeenCalled();
  });

  for (const [status, message] of [
    [400, 'Ya has reportado este contenido.'],
    [429, 'Has reportado demasiado. Por favor, espera un momento.'],
  ] as const) {
    it(`permite reintentar y muestra el error ${status}`, async () => {
      reports.createReport.and.returnValue(throwError(() => ({ status })));
      const pending = component.submitReport();
      validation.next({ blocked: false });
      await pending;
      await Promise.resolve();
      expect(component.isSubmitting).toBeFalse();
      expect(dismiss).not.toHaveBeenCalled();
      expect(notices).toContain(message);
    });
  }
});
