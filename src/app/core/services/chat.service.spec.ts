import { ActivatedRoute } from '@angular/router';
import { provideRouter } from '@angular/router';
import { importProvidersFrom } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SocialLoginModule } from '@abacritt/angularx-social-login';
import { provideHttpClient } from '@angular/common/http';
import { of } from 'rxjs';

import { AuthService } from '../../features/auth/services/auth.service';
import { ChatService } from './chat.service';

describe('ChatService', () => {
  let service: ChatService;
  let httpMock: HttpTestingController;
  let authService: jasmine.SpyObj<AuthService>;

  beforeEach(() => {
    authService = jasmine.createSpyObj('AuthService', ['getCurrentUserObservable']);
    authService.getCurrentUserObservable.and.returnValue(of(null));

    TestBed.configureTestingModule({
      providers: [
        ChatService,
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: authService },
        provideRouter([]),
        importProvidersFrom(SocialLoginModule),
        { provide: 'SocialAuthServiceConfig', useValue: { autoLogin: false, providers: [], onError: () => undefined } },
        { provide: ActivatedRoute, useValue: { snapshot: {}, params: of({}), queryParams: of({}), data: of({}), fragment: of(null) } }
      ]
    });

    service = TestBed.inject(ChatService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('retries transient 500 errors when loading conversations', fakeAsync(() => {
    const result$ = service.loadConversations({
      withDetails: false,
      retryAttempts: 1
    });

    result$.subscribe(conversations => {
      expect(conversations.length).toBe(1);
      expect(conversations[0].displayName).toBe('Ana');
    });

    const firstReq = httpMock.expectOne((req) =>
      req.url.includes('/chat/conversations') &&
      req.params.get('skip') === '0' &&
      req.params.get('limit') === '20'
    );
    firstReq.flush({ error: 'server unavailable' }, {
      status: 500,
      statusText: 'Internal Server Error'
    });

    tick(800);

    const secondReq = httpMock.expectOne((req) =>
      req.url.includes('/chat/conversations') &&
      req.params.get('skip') === '0' &&
      req.params.get('limit') === '20'
    );
    secondReq.flush([
      {
        id: 1,
        last_message_preview: 'Hola',
        other_participant_name: 'Ana',
        other_participant_id: 2,
        last_message_at: new Date().toISOString()
      }
    ]);
  }));
});
