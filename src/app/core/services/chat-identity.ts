import { ChatConversation } from '../models/chat.model';

export function canonicalUserId(value: unknown): number | null {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : null;
}

export function sessionUserId(user: { user_id?: string | number; id?: string | number; role?: string } | null): number | null {
  if (!user) return null;
  // En sesiones de proveedor, id puede ser providers.id, no users.id.
  const value = user.user_id ?? (user.role === 'CLIENT' ? user.id : null);
  return typeof value === 'string' && /^[1-9]\d*$/.test(value)
    ? canonicalUserId(Number(value)) : canonicalUserId(value);
}

/** Solo se utilizan identificadores de usuarios incluidos en el detalle de conversación. */
export function conversationPeerUserId(conversation: ChatConversation, currentUserId: unknown): number | null {
  const current = typeof currentUserId === 'string' && /^[1-9]\d*$/.test(currentUserId)
    ? canonicalUserId(Number(currentUserId)) : canonicalUserId(currentUserId);
  const client = canonicalUserId(conversation.client?.id);
  const provider = canonicalUserId(conversation.provider?.id);
  if (!current || !client || !provider || client === provider || client !== conversation.clientId) return null;
  if (current === client) return provider;
  if (current === provider) return client;
  return null;
}

export function isChatUnavailable(error: any): boolean {
  return error?.status === 403 && error?.error?.detail?.code === 'CHAT_UNAVAILABLE';
}

export const CHAT_UNAVAILABLE_MESSAGE = 'Esta conversación no está disponible para enviar mensajes.';