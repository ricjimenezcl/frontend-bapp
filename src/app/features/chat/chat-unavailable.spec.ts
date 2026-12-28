import { FormBuilder } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { CHAT_UNAVAILABLE_MESSAGE } from '../../core/services/chat-identity';
import { ChatPage } from './chat.page';
import { ChatComponent } from '../../pages/provider/chat/chat.component';

describe('CHAT_UNAVAILABLE en chats', () => {
  const unavailable = { status: 403, error: { detail: { code: 'CHAT_UNAVAILABLE' } } };

  it('restaura el mensaje del cliente y muestra un error claro', () => {
    const chat = { getCurrentUser: () => of({ user_id: 12 }), sendMessage: () => throwError(() => unavailable) };
    const page = new ChatPage({} as any, {} as any, chat as any, {} as any,
      { validateText: () => of({ blocked: false }) } as any, {} as any);
    page.conversationId = 7;
    page.newMessage = 'Mensaje de prueba';
    page.sendMessage();
    expect(page.newMessage).toBe('Mensaje de prueba');
    expect(page.chatInputError).toBe(CHAT_UNAVAILABLE_MESSAGE);
    expect(page.messages.length).toBe(0);
    page.ngOnDestroy();
  });

  it('retira el mensaje optimista del proveedor y restaura el formulario', () => {
    const chat = { sendMessage: () => throwError(() => unavailable) };
    const page = new ChatComponent({} as any, {} as any, chat as any, {} as any,
      new FormBuilder(), { markForCheck: () => {} } as any, {} as any);
    (page as any).conversationId = 7;
    (page as any).currentUserId = 34;
    page.messageForm.patchValue({ content: 'Mensaje de prueba' });
    page.sendMessage();
    expect(page.error()).toBe(CHAT_UNAVAILABLE_MESSAGE);
    expect(page.messages().length).toBe(0);
    expect(page.messageForm.value.content).toBe('Mensaje de prueba');
  });
});