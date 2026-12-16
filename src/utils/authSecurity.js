// Brauzer darajasida autentifikatsiya xavfsizligi:
// Ochiq parolsiz tuzlangan SHA-256 tekshiruvi, imzolangan sessionStorage sessiyasi va brute-force cheklovi

const USER_SALT = 'gk_u_v2';
const PASS_SALT = 'gk_p_v2';
const HASH_ROUNDS = 1000;

const EXPECTED_USER_HASH = '6a10a4dd2d1ac38bb2c88387e2440bd5ac21856623533bf402ffe553697e3e0d';
const EXPECTED_PASS_HASH = '650b73b36f5c90c5fdaaeb4ea65501855fb2df1cceab9ad5e3eb60d8200a28e7';

export const SESSION_STORAGE_KEY = 'gardenkids_admin_session_v2';
export const LEGACY_AUTH_LOCAL_KEY = 'gardenkids_admin_session';
const THROTTLE_STORAGE_KEY = 'gardenkids_auth_throttle_v2';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 soat
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 30 * 1000; // 30 soniya

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function encodeUtf8(str) {
  return new TextEncoder().encode(String(str ?? ''));
}

function bytesToHex(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

function rotr(x, n) {
  return (x >>> n) | (x << (32 - n));
}

export function sha256Bytes(data) {
  const bytes = data instanceof Uint8Array ? data : encodeUtf8(data);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  [h0, h1, h2, h3, h4, h5, h6, h7].forEach((val, idx) => {
    outView.setUint32(idx * 4, val, false);
  });
  return out;
}

export function sha256Hex(str) {
  return bytesToHex(sha256Bytes(str));
}

export function hmacSha256Hex(keyStr, msgStr) {
  let keyBytes = encodeUtf8(keyStr);
  if (keyBytes.length > 64) {
    keyBytes = sha256Bytes(keyBytes);
  }
  const paddedKey = new Uint8Array(64);
  paddedKey.set(keyBytes);

  const oKeyPad = new Uint8Array(64);
  const iKeyPad = new Uint8Array(64);
  for (let i = 0; i < 64; i++) {
    oKeyPad[i] = paddedKey[i] ^ 0x5c;
    iKeyPad[i] = paddedKey[i] ^ 0x36;
  }

  const msgBytes = encodeUtf8(msgStr);
  const inner = new Uint8Array(64 + msgBytes.length);
  inner.set(iKeyPad);
  inner.set(msgBytes, 64);
  const innerHash = sha256Bytes(inner);

  const outer = new Uint8Array(64 + 32);
  outer.set(oKeyPad);
  outer.set(innerHash, 64);
  return bytesToHex(sha256Bytes(outer));
}

function stretchHash(salt, value, rounds = HASH_ROUNDS) {
  let h = sha256Hex(`${salt}:${value}`);
  for (let i = 1; i < rounds; i++) {
    h = sha256Hex(`${salt}:${h}`);
  }
  return h;
}

function timingSafeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function getSessionSigningKey() {
  const origin = typeof window !== 'undefined' && window.location ? window.location.origin : 'local';
  return hmacSha256Hex(`${EXPECTED_PASS_HASH}|${EXPECTED_USER_HASH}`, `${origin}|gk_session_v2`);
}

function generateNonce() {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint8Array(16);
    crypto.getRandomValues(buf);
    return bytesToHex(buf);
  }
  return sha256Hex(`${Date.now()}:${Math.random()}`).slice(0, 32);
}

function getSessionStorageSafe() {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

export function purgeLegacyAuthStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(LEGACY_AUTH_LOCAL_KEY);
    }
  } catch {
    // E'tiborsiz qoldirish
  }
}

export function verifyAdminCredentials(username, password) {
  const cleanUser = String(username || '').trim();
  const rawPass = String(password || '');
  const userOk = timingSafeEqualStr(stretchHash(USER_SALT, cleanUser), EXPECTED_USER_HASH);
  const passOk = timingSafeEqualStr(stretchHash(PASS_SALT, rawPass), EXPECTED_PASS_HASH);
  return userOk && passOk;
}

export function signSessionPayload(username) {
  const issuedAt = Date.now();
  const expiresAt = issuedAt + SESSION_TTL_MS;
  const nonce = generateNonce();
  const body = `${username}|${issuedAt}|${expiresAt}|${nonce}`;
  const sig = hmacSha256Hex(getSessionSigningKey(), body);
  return {
    u: username,
    iat: issuedAt,
    exp: expiresAt,
    n: nonce,
    sig,
  };
}

export function saveSignedSession(username) {
  purgeLegacyAuthStorage();
  const payload = signSessionPayload(username);
  const ss = getSessionStorageSafe();
  let persisted = false;
  if (ss) {
    try {
      ss.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
      persisted = true;
    } catch {
      // sessionStorage to'lsa ham joriy xotirada sessiya ishlayveradi
    }
  }
  return { ...payload, persisted };
}

export function readVerifiedSession() {
  purgeLegacyAuthStorage();
  const ss = getSessionStorageSafe();
  if (!ss) return null;

  try {
    const raw = ss.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed.u !== 'string' ||
      typeof parsed.iat !== 'number' ||
      typeof parsed.exp !== 'number' ||
      typeof parsed.n !== 'string' ||
      typeof parsed.sig !== 'string'
    ) {
      ss.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    if (Date.now() > parsed.exp) {
      ss.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    const expectedSig = hmacSha256Hex(
      getSessionSigningKey(),
      `${parsed.u}|${parsed.iat}|${parsed.exp}|${parsed.n}`
    );
    if (!timingSafeEqualStr(parsed.sig, expectedSig)) {
      ss.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return { username: parsed.u, expiresAt: parsed.exp };
  } catch {
    try {
      ss.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore
    }
    return null;
  }
}

export function clearSignedSession() {
  purgeLegacyAuthStorage();
  const ss = getSessionStorageSafe();
  if (ss) {
    try {
      ss.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore
    }
  }
}

export function getLoginThrottleState() {
  const ss = getSessionStorageSafe();
  if (!ss) return { attempts: 0, lockedUntil: 0, remainingSeconds: 0 };
  try {
    const raw = ss.getItem(THROTTLE_STORAGE_KEY);
    if (!raw) return { attempts: 0, lockedUntil: 0, remainingSeconds: 0 };
    const parsed = JSON.parse(raw);
    const lockedUntil = Number(parsed?.lockedUntil) || 0;
    const attempts = Number(parsed?.attempts) || 0;
    const now = Date.now();
    if (lockedUntil > now) {
      return {
        attempts,
        lockedUntil,
        remainingSeconds: Math.ceil((lockedUntil - now) / 1000),
      };
    }
    if (lockedUntil && lockedUntil <= now) {
      ss.removeItem(THROTTLE_STORAGE_KEY);
      return { attempts: 0, lockedUntil: 0, remainingSeconds: 0 };
    }
    return { attempts, lockedUntil: 0, remainingSeconds: 0 };
  } catch {
    return { attempts: 0, lockedUntil: 0, remainingSeconds: 0 };
  }
}

export function recordFailedLoginAttempt() {
  const ss = getSessionStorageSafe();
  const current = getLoginThrottleState();
  const nextAttempts = current.attempts + 1;
  const lockedUntil = nextAttempts >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCK_DURATION_MS : 0;
  if (ss) {
    try {
      ss.setItem(THROTTLE_STORAGE_KEY, JSON.stringify({ attempts: nextAttempts, lockedUntil }));
    } catch {
      // ignore
    }
  }
  return {
    attempts: nextAttempts,
    lockedUntil,
    remainingSeconds: lockedUntil ? Math.ceil((lockedUntil - Date.now()) / 1000) : 0,
  };
}

export function resetLoginThrottle() {
  const ss = getSessionStorageSafe();
  if (ss) {
    try {
      ss.removeItem(THROTTLE_STORAGE_KEY);
    } catch {
      // ignore
    }
  }
}
