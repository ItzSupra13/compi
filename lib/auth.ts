import crypto from "crypto"

export function generateState(): string {
  return crypto.randomBytes(32).toString("hex")
}

export function generateCsrfToken(): string {
  return crypto.randomBytes(32).toString("hex")
}

export function validateCsrfToken(token: string, stored: string): boolean {
  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(stored))
}

export function encodeState(extensionId: string, csrfToken: string): string {
  return Buffer.from(JSON.stringify({ extensionId, csrfToken })).toString("base64")
}

export function decodeState(state: string): { extensionId: string; csrfToken: string } | null {
  try {
    return JSON.parse(Buffer.from(state, "base64").toString())
  } catch {
    return null
  }
}
