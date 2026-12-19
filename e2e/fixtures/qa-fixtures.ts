import { test as base, expect, APIRequestContext } from '@playwright/test';

export interface QaEnv {
  apiUrl: string;
  clientEmail?: string;
  clientPassword?: string;
  providerEmail?: string;
  providerPassword?: string;
}

export const qaEnv: QaEnv = {
  apiUrl: process.env.QA_API_URL ?? 'http://127.0.0.1:8000/api/v1',
  clientEmail: process.env.E2E_CLIENT_EMAIL,
  clientPassword: process.env.E2E_CLIENT_PASSWORD,
  providerEmail: process.env.E2E_PROVIDER_EMAIL,
  providerPassword: process.env.E2E_PROVIDER_PASSWORD,
};

export async function loginByApi(request: APIRequestContext, email: string, password: string, role: 'CLIENT' | 'PROVIDER') {
  return request.post(`${qaEnv.apiUrl}/auth/login`, {
    data: { username: email, password, role },
  });
}

export const test = base;
export { expect };
