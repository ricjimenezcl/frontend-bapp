import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Camera } from '@capacitor/camera';

import { CameraService } from './camera.service';

describe('CameraService', () => {
  let service: CameraService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(CameraService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('NAT-001: mockea cámara frontal y trasera sin dispositivo', async () => {
    spyOn(Camera, 'getPhoto').and.resolveTo({
      dataUrl: 'data:image/jpeg;base64,aGVsbG8=',
      format: 'jpeg',
      saved: false,
    });

    const selfie = await service.takePhotoAsBlob('front');
    const document = await service.takePhotoAsBlob('rear');

    expect(selfie).toBeInstanceOf(Blob);
    expect(document).toBeInstanceOf(Blob);
    expect((Camera.getPhoto as jasmine.Spy).calls.count()).toBe(2);
  });
});
