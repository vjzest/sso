import { randomUUID } from "crypto";

interface SSOCodeData {
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  projectSlug: string;
  roleId: string;
  createdAt: number;
}

// In-memory store for SSO codes with auto-expiry
const ssoCodeStore = new Map<string, SSOCodeData>();
const SSO_CODE_TTL = 5 * 60 * 1000; // 5 minutes

// Cleanup expired codes periodically
setInterval(() => {
  const now = Date.now();
  for (const [code, data] of ssoCodeStore.entries()) {
    if (now - data.createdAt > SSO_CODE_TTL) {
      ssoCodeStore.delete(code);
    }
  }
}, 60 * 1000); // Check every minute

export const setSSOCode = (data: Omit<SSOCodeData, "createdAt">): string => {
  const code = randomUUID();
  ssoCodeStore.set(code, {
    ...data,
    createdAt: Date.now(),
  });
  return code;
};

export const getSSOCode = (code: string): SSOCodeData | null => {
  const data = ssoCodeStore.get(code);
  if (!data) return null;

  // Check if expired
  if (Date.now() - data.createdAt > SSO_CODE_TTL) {
    ssoCodeStore.delete(code);
    return null;
  }

  return data;
};

export const deleteSSOCode = (code: string): boolean => {
  return ssoCodeStore.delete(code);
};

// Get and delete in one operation (for one-time use)
export const consumeSSOCode = (code: string): SSOCodeData | null => {
  const data = getSSOCode(code);
  if (data) {
    deleteSSOCode(code);
  }
  return data;
};
