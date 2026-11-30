const COOKIE = "ie_session";
const MAX_AGE = 60 * 60 * 24 * 30;

export function sessionCookieName() {
  return COOKIE;
}

export function sessionCookieMaxAge() {
  return MAX_AGE;
}

function secret() {
  const value = process.env.SESSION_SECRET?.trim();
  return value && value.length >= 16 ? value : null;
}

function bytesToB64url(bytes: Uint8Array) {
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function b64urlToBytes(value: string) {
  const padded = value.replaceAll("-", "+").replaceAll("_", "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

async function hmac(payload: string, keyText: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(keyText),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return bytesToB64url(new Uint8Array(signature));
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 200;
}

export async function createSession(email: string) {
  const key = secret();
  if (!key) return null;
  const payload = bytesToB64url(
    new TextEncoder().encode(
      JSON.stringify({
        email: email.toLowerCase(),
        exp: Date.now() + MAX_AGE * 1000,
      }),
    ),
  );
  return `${payload}.${await hmac(payload, key)}`;
}

export async function readSession(token: string | undefined | null) {
  const key = secret();
  if (!key || !token || !token.includes(".")) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = await hmac(payload, key);
  if (expected.length !== signature.length) return null;
  let diff = 0;
  for (let index = 0; index < expected.length; index += 1) {
    diff |= expected.charCodeAt(index) ^ signature.charCodeAt(index);
  }
  if (diff !== 0) return null;
  try {
    const data = JSON.parse(new TextDecoder().decode(b64urlToBytes(payload))) as {
      email?: string;
      exp?: number;
    };
    if (!data.email || !isEmail(data.email) || !data.exp || data.exp < Date.now()) {
      return null;
    }
    return data.email;
  } catch {
    return null;
  }
}
