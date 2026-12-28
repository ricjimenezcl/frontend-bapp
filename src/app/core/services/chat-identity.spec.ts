import { ChatConversation } from '../models/chat.model';
import { canonicalUserId, conversationPeerUserId, isChatUnavailable, sessionUserId } from './chat-identity';

describe('Identidad canónica de chat', () => {
  const conversation = {
    clientId: 12, providerId: 99,
    client: { id: 12 }, provider: { id: 34 }
  } as ChatConversation;

  it('resuelve ambos participantes usando users.id y no providers.id', () => {
    expect(conversationPeerUserId(conversation, 12)).toBe(34);
    expect(conversationPeerUserId(conversation, '34')).toBe(12);
    expect(conversationPeerUserId(conversation, 99)).toBeNull();
  });

  it('rechaza participantes ausentes, inconsistentes o ajenos', () => {
    expect(conversationPeerUserId({ ...conversation, provider: undefined }, 12)).toBeNull();
    expect(conversationPeerUserId({ ...conversation, clientId: 13 }, 34)).toBeNull();
    expect(conversationPeerUserId({ ...conversation, provider: conversation.client }, 12)).toBeNull();
    expect(conversationPeerUserId(conversation, 42)).toBeNull();
    expect(conversationPeerUserId(conversation, '12x')).toBeNull();
    expect(canonicalUserId('34')).toBeNull();
    expect(canonicalUserId(NaN)).toBeNull();
    expect(canonicalUserId(0)).toBeNull();
  });

  it('no interpreta providers.id de la sesión como users.id', () => {
    expect(sessionUserId({ role: 'PROVIDER', id: 12 })).toBeNull();
    expect(sessionUserId({ role: 'PROVIDER', id: 12, user_id: 34 })).toBe(34);
    expect(sessionUserId({ role: 'CLIENT', id: 12 })).toBe(12);
    expect(sessionUserId({ role: 'PROVIDER', id: 12, user_id: '34x' })).toBeNull();
  });

  it('distingue CHAT_UNAVAILABLE de otros errores 403', () => {
    expect(isChatUnavailable({ status: 403, error: { detail: { code: 'CHAT_UNAVAILABLE' } } })).toBeTrue();
    expect(isChatUnavailable({ status: 403, error: { detail: { code: 'PREMIUM_REQUIRED' } } })).toBeFalse();
    expect(isChatUnavailable({ status: 500, error: { detail: { code: 'CHAT_UNAVAILABLE' } } })).toBeFalse();
  });
});