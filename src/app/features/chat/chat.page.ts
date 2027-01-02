import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ChatService } from '../../core/services/chat.service';
import { ChatConversation, ChatMessage } from '../../core/models/chat.model';
import { WebSocketService } from '../../core/services/websocket.service';
import { takeUntil, filter } from 'rxjs/operators';
import { Subject, forkJoin } from 'rxjs';
import { ContentFilterService } from '../../shared/services/content-filter.service';
import { BlockButtonComponent } from '../../shared/components/block-button/block-button.component';
import { ReportButtonComponent } from '../../shared/components/report-button/report-button.component';
import { ReportedEntityType } from '../../core/models/report.model';
import { CHAT_UNAVAILABLE_MESSAGE, conversationPeerUserId, isChatUnavailable, sessionUserId } from '../../core/services/chat-identity';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.page.html',
  styleUrls: ['./chat.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, BlockButtonComponent, ReportButtonComponent]
})
export class ChatPage implements OnInit, OnDestroy {
  readonly chatMessageEntityType = ReportedEntityType.CHAT_MESSAGE;
  conversationId: number | null = null;
  messages: ChatMessage[] = [];
  loading = false;
  newMessage = '';
  conversationName = 'Chat';
  isSendingMessage = false;
  isValidatingMessage = false;
  chatInputError = '';
  peerUserId: number | null = null;
  private conversation: ChatConversation | null = null;
  private currentUserId: number | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private chatService: ChatService,
    private webSocketService: WebSocketService,
    private contentFilterService: ContentFilterService,
    private location: Location
  ) {
    // Obtener el usuario actual al inicializar
    this.chatService.getCurrentUser().pipe(takeUntil(this.destroy$)).subscribe(user => {
      this.currentUserId = sessionUserId(user);
      if (this.conversation) this.peerUserId = conversationPeerUserId(this.conversation, this.currentUserId);
    });
  }

  ngOnInit() {
    // Get conversationId from route parameter
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.conversationId = Number(params['id']);
        this.conversation = null;
        this.peerUserId = null;
        this.loadConversation();
        this.setupRealtimeForConversation();
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupRealtimeForConversation() {
    // Subscribe to WebSocket messages for this conversation (realtime updates)
    this.webSocketService.getChatMessages$()
      .pipe(
        filter((msg: any) => this.conversationId !== null && msg.conversationId === this.conversationId),
        takeUntil(this.destroy$)
      )
      .subscribe(msg => {
        // Map incoming WS message to ChatMessage and append
        const newMsg: ChatMessage = {
          id: msg.messageId,
          conversationId: this.conversationId || 0,
          senderId: msg.senderId,
          messageContent: msg.content,
          isRead: false,
          createdAt: new Date(msg.timestamp),
          updatedAt: new Date(msg.timestamp),
          sender: undefined
        };

        this.messages = [...this.messages, newMsg];
        // No llamar markAllMessagesAsRead() aquí — se ejecuta una sola vez en loadMessages()
        // Llamarlo en cada mensaje entrante generaba N llamadas HTTP redundantes
      });
  }

  loadConversation(silent = false) {
    if (!this.conversationId) return;
    const conversationId = this.conversationId;

    if (!silent) {
      this.loading = true;
    }

    // Optimización: cargar conversación y mensajes en paralelo
    forkJoin({
      conversation: this.chatService.getConversation(conversationId, { setActive: true }),
      messages: this.chatService.getMessages(conversationId)
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: ({ conversation, messages }) => {
        if (conversationId !== this.conversationId) return;
        this.conversation = conversation;
        this.peerUserId = conversationPeerUserId(conversation, this.currentUserId);
        const cachedConv = this.chatService.getCachedConversations().find(c => c.id === this.conversationId);

        // Strategy 1: Use cached display name if available (usually has the correct "Other" name)
        if (cachedConv && cachedConv.displayName) {
          this.conversationName = cachedConv.displayName;
        } else {
          // Strategy 2: Determine context from URL (Strongest signal)
          const isClientContext = this.router.url.includes('/client/');
          const isProviderContext = this.router.url.includes('/provider/');

          if (isClientContext) {
            // If I am in client view, I want to see the Provider
            this.conversationName = conversation.provider?.displayName || conversation.provider?.email || 'Proveedor';
          } else if (isProviderContext) {
            // If I am in provider view, I want to see the Client
            this.conversationName = conversation.client?.displayName || conversation.client?.email || 'Cliente';
          } else {
            // Strategy 3: Fallback to ID comparison
            const myId = Number(this.currentUserId);
            const clientId = Number(conversation.clientId);

            if (myId === clientId) {
              this.conversationName = conversation.provider?.displayName || conversation.provider?.email || 'Proveedor';
            } else {
              this.conversationName = conversation.client?.displayName || conversation.client?.email || 'Cliente';
            }
          }
        }

        // Procesar mensajes
        console.log('Mensajes cargados:', messages.length);
        this.messages = messages;
        this.loading = false;

        // Marcar todos como leídos en un solo paso
        this.markUnreadMessages();
      },
      error: (error) => {
        if (conversationId !== this.conversationId) return;
        console.error('Error loading conversation');
        this.loading = false;
      }
    });
  }

  private markUnreadMessages() {
    if (!this.conversationId) return;
    // Marcar todos los mensajes de la conversación como leídos para este usuario
    this.chatService.markAllMessagesAsRead(this.conversationId).subscribe();
  }

  isMyMessage(message: ChatMessage): boolean {
    // Comparar con el usuario actual almacenado
    const isMine = this.currentUserId !== null && message.senderId === this.currentUserId;
    return isMine;
  }

  sendMessage() {
    if (!this.conversationId || !this.newMessage.trim() || this.isSendingMessage || this.isValidatingMessage) return;

    const messageContent = this.newMessage.trim();
    this.chatInputError = '';
    this.isValidatingMessage = true;

    this.contentFilterService.validateText(messageContent, 'chat').subscribe({
      next: (result) => {
        this.isValidatingMessage = false;
        if (result.blocked) {
          this.chatInputError = 'El mensaje contiene lenguaje no permitido. Ajusta el texto para continuar.';
          return;
        }
        this.sendMessageToApi(messageContent);
      },
      // UX fail-open: backend vuelve a validar al persistir.
      error: () => {
        this.isValidatingMessage = false;
        this.sendMessageToApi(messageContent);
      }
    });
  }

  private sendMessageToApi(messageContent: string): void {
    if (!this.conversationId) {
      return;
    }

    const conversationId = this.conversationId;
    this.isSendingMessage = true;
    this.newMessage = ''; // Limpiar inmediatamente

    this.chatService.sendMessage(conversationId, {
      content: messageContent
    }).subscribe({
      next: (newMsg) => {
        // Agregar el mensaje nuevo a la lista
        this.messages = [...this.messages, newMsg];
        this.isSendingMessage = false;
      },
      error: (error) => {
        console.error('Error sending message');
        // Restaurar el mensaje si falló
        this.newMessage = messageContent;
        this.chatInputError = isChatUnavailable(error) ? CHAT_UNAVAILABLE_MESSAGE : 'No pudimos enviar el mensaje. Intenta nuevamente.';
        this.isSendingMessage = false;
      }
    });
  }

  goBack() {
    this.location.back();
  }
}
