// Honest local crypto helper using Web Crypto API (SHA-256 PIN hash + AES-GCM payload encryption)
// Falls back cleanly only when crypto.subtle is unavailable (e.g., insecure non-localhost HTTP).

export function isWebCryptoAvailable(): boolean {
  return typeof window !== 'undefined' && !!window.crypto && !!window.crypto.subtle;
}

function toBase64(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  if (!isWebCryptoAvailable()) {
    return `plain-fallback:${salt}:${pin}`;
  }
  const data = new TextEncoder().encode(`${salt}:${pin}:nexus-vault`);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  return toBase64(digest);
}

async function deriveAesKey(pin: string, saltBytes: Uint8Array): Promise<CryptoKey> {
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(pin),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes as BufferSource,
      iterations: 60000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptVaultData(pin: string, saltB64: string, plaintext: string): Promise<{ cipherB64: string; ivB64: string; encrypted: boolean }> {
  if (!isWebCryptoAvailable()) {
    return { cipherB64: btoa(unescape(encodeURIComponent(plaintext))), ivB64: '', encrypted: false };
  }
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(pin, fromBase64(saltB64));
  const cipher = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(plaintext)
  );
  return { cipherB64: toBase64(cipher), ivB64: toBase64(iv), encrypted: true };
}

export async function decryptVaultData(pin: string, saltB64: string, cipherB64: string, ivB64: string, encrypted: boolean): Promise<string | null> {
  try {
    if (!encrypted || !isWebCryptoAvailable()) {
      return decodeURIComponent(escape(atob(cipherB64)));
    }
    const key = await deriveAesKey(pin, fromBase64(saltB64));
    const plain = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromBase64(ivB64) as BufferSource },
      key,
      fromBase64(cipherB64) as BufferSource
    );
    return new TextDecoder().decode(plain);
  } catch {
    return null;
  }
}

export function generateSaltB64(): string {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    return toBase64(window.crypto.getRandomValues(new Uint8Array(16)));
  }
  return btoa(String(Date.now()));
}
