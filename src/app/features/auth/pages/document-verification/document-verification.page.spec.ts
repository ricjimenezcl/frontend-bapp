import { Subject } from 'rxjs';
import { DocumentVerificationPage } from './document-verification.page';

describe('DocumentVerificationPage: pausa de verificación', () => {
  let page: DocumentVerificationPage;
  let uploadService: any;

  beforeEach(() => {
    uploadService = {
      uploadProgress$: new Subject(),
      getVerificationStatus: jasmine.createSpy('getVerificationStatus'),
      uploadDocument: jasmine.createSpy('uploadDocument'),
      initiateVerification: jasmine.createSpy('initiateVerification'),
    };
    page = new DocumentVerificationPage(
      uploadService,
      {} as any,
      {} as any,
      { create: async () => ({ present: async () => undefined }) } as any,
      {} as any,
    );
  });

  afterEach(() => page.ngOnDestroy());

  it('no consulta ni procesa documentos cuando está pausada', async () => {
    page.ngOnInit();
    await page.captureSelfie();
    await page.selectIdDocument('front');
    await page.uploadSelfie();
    await page.uploadIdDocument('front');
    await page.initiateVerification();

    expect(page.identityVerificationAvailable).toBeFalse();
    expect(uploadService.getVerificationStatus).not.toHaveBeenCalled();
    expect(uploadService.uploadDocument).not.toHaveBeenCalled();
    expect(uploadService.initiateVerification).not.toHaveBeenCalled();
  });

  it('no transforma el agotamiento de reintentos en rechazo', () => {
    page.state.verificationStatus = 'PENDING';
    page.state.retryCount = page.state.maxRetries;

    (page as any).retryWithExponentialBackoff();

    expect(page.state.verificationStatus).toBe('PENDING');
    expect(page.state.step).toBe('WAITING');
  });
});