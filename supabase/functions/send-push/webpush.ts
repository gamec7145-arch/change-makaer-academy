// ============================================================
// CMA Web Push — dependency-free helpers (WebCrypto only).
// RFC 8291 (aes128gcm) + RFC 8292 (VAPID). Deno Edge Function
// ebong Node — duitotei chole (global crypto.subtle lage).
// ============================================================

export function b64urlEncode(bytes: Uint8Array): string {
  let s = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    s += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function b64urlDecode(s: string): Uint8Array {
  const norm = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(norm + "=".repeat((4 - (norm.length % 4)) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let off = 0;
  for (const p of parts) { out.set(p, off); off += p.length; }
  return out;
}

// ---- HKDF (RFC 5869, SHA-256), haate lekha — WebCrypto te
// ---- shudhu Extract kora jay na, tai HMAC diye nijei kori.
async function hmac(keyBytes: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, data));
}

async function hkdfExtract(salt: Uint8Array, ikm: Uint8Array): Promise<Uint8Array> {
  return hmac(salt.length ? salt : new Uint8Array(32), ikm);
}

async function hkdfExpand(
  prk: Uint8Array, info: Uint8Array, length: number,
): Promise<Uint8Array> {
  const out = new Uint8Array(length);
  let t = new Uint8Array(0);
  let done = 0;
  let counter = 1;
  while (done < length) {
    const data = new Uint8Array(t.length + info.length + 1);
    data.set(t, 0);
    data.set(info, t.length);
    data[data.length - 1] = counter;
    t = await hmac(prk, data);
    const take = Math.min(t.length, length - done);
    out.set(t.subarray(0, take), done);
    done += take;
    counter++;
  }
  return out;
}

// VAPID keypair: public = base64url(65-byte uncompressed point),
// private = base64url(32-byte scalar). Dono-i ekshathe toiri korte hobe.
export function vapidPublicXY(publicKeyB64: string): { x: string; y: string } {
  const point = b64urlDecode(publicKeyB64);
  if (point.length !== 65 || point[0] !== 4) throw new Error("bad VAPID public key");
  return {
    x: b64urlEncode(point.subarray(1, 33)),
    y: b64urlEncode(point.subarray(33, 65)),
  };
}

async function importVapidPrivate(
  publicKeyB64: string, privateScalarB64: string,
): Promise<CryptoKey> {
  const { x, y } = vapidPublicXY(publicKeyB64);
  return crypto.subtle.importKey(
    "jwk",
    { kty: "EC", crv: "P-256", x, y, d: privateScalarB64, ext: true },
    { name: "ECDSA", namedCurve: "P-256" },
    false, ["sign"],
  );
}

// ---- VAPID Authorization header (RFC 8292) ----
export async function vapidAuthHeader(
  endpoint: string, publicKeyB64: string, privateScalarB64: string,
  subject: string,
): Promise<string> {
  const aud = new URL(endpoint).origin;
  const exp = Math.floor(Date.now() / 1000) + 12 * 60 * 60;
  const header = b64urlEncode(new TextEncoder().encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const payload = b64urlEncode(new TextEncoder().encode(JSON.stringify({ aud, exp, sub: subject })));
  const unsigned = `${header}.${payload}`;
  const key = await importVapidPrivate(publicKeyB64, privateScalarB64);
  const sig = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    key, new TextEncoder().encode(unsigned),
  );
  return `vapid t=${unsigned}.${b64urlEncode(new Uint8Array(sig))}, k=${publicKeyB64}`;
}

// ---- Payload encrypt (RFC 8291, aes128gcm) ----
// Receiver er p256dh/auth diye encrypt kore; push service shudhu
// opaque ciphertext dekhe, decrypt kore browser nije.
// Body er salt ar encryption er salt EKTAAI hote hobe, tai salt
// ekhanei baniye ferot dewa hoy.
export async function encryptPayload(
  p256dhB64: string, authB64: string, plaintext: string,
): Promise<{ salt: Uint8Array; ciphertext: Uint8Array; localPublicKey: Uint8Array }> {
  const remotePublic = b64urlDecode(p256dhB64);
  const authSecret = b64urlDecode(authB64);
  const salt = crypto.getRandomValues(new Uint8Array(16));

  const local = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"],
  );
  const localPublicKey = new Uint8Array(await crypto.subtle.exportKey("raw", local.publicKey));
  const sharedSecret = new Uint8Array(await crypto.subtle.deriveBits(
    { name: "ECDH", public: await crypto.subtle.importKey(
      "raw", remotePublic, { name: "ECDH", namedCurve: "P-256" }, false, [],
    ) },
    local.privateKey, 256,
  ));

  // RFC 8291 §3.4: PRK = HKDF-Extract(auth_secret, shared_secret)
  const prk = await hkdfExtract(authSecret, sharedSecret);
  const keyInfo = concat(
    new TextEncoder().encode("Content-Encoding: aes128gcm"),
    new Uint8Array([0]), remotePublic, localPublicKey,
  );
  const nonceInfo = concat(
    new TextEncoder().encode("Content-Encoding: nonce"),
    new Uint8Array([0]), remotePublic, localPublicKey,
  );
  const cek = await hkdfExpand(prk, keyInfo, 16);
  const nonce = await hkdfExpand(prk, nonceInfo, 12);

  const aesKey = await crypto.subtle.importKey(
    "raw", cek, { name: "AES-GCM" }, false, ["encrypt"],
  );
  const data = concat(new TextEncoder().encode(plaintext), new Uint8Array([2]));
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: nonce }, aesKey, data,
  ));
  return { salt, ciphertext, localPublicKey };
}

// Ekta subscription e push pathano — 200/201 hole ok, 404/410 hole dead.
export async function sendWebPush(
  sub: { endpoint: string; p256dh: string; auth: string },
  payload: string,
  vapid: { publicKey: string; privateKey: string; subject: string },
): Promise<{ ok: boolean; dead: boolean; status: number }> {
  const { salt, ciphertext, localPublicKey } = await encryptPayload(sub.p256dh, sub.auth, payload);
  const rs = new Uint8Array(4);
  new DataView(rs.buffer).setUint32(0, 4096);
  const body = concat(salt, rs, new Uint8Array([65]), localPublicKey, ciphertext);

  const authHeader = await vapidAuthHeader(sub.endpoint, vapid.publicKey, vapid.privateKey, vapid.subject);
  let res: Response;
  try {
    res = await fetch(sub.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Encoding": "aes128gcm",
        "Authorization": authHeader,
        "TTL": "86400",
      },
      body,
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    return { ok: false, dead: false, status: 0 };
  }
  return { ok: res.status === 200 || res.status === 201, dead: res.status === 404 || res.status === 410, status: res.status };
}

// ---- TEST ONLY: receiver hishebe decrypt (Node test e bebohar) ----
export async function decryptPayloadForTest(
  body: Uint8Array,
  receiverPrivateJwk: { d: string; x: string; y: string },
  authB64: string,
): Promise<string> {
  const salt = body.subarray(0, 16);
  const rs = new DataView(body.buffer, body.byteOffset + 16, 4).getUint32(0);
  void rs;
  const keyLen = body[20];
  const senderPublic = body.subarray(21, 21 + keyLen);
  const ciphertext = body.subarray(21 + keyLen);
  const authSecret = b64urlDecode(authB64);
  const privKey = await crypto.subtle.importKey(
    "jwk",
    { kty: "EC", crv: "P-256", d: receiverPrivateJwk.d, x: receiverPrivateJwk.x, y: receiverPrivateJwk.y, ext: true },
    { name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"],
  );
  const receiverPublicRaw = concat(
    new Uint8Array([4]),
    b64urlDecode(receiverPrivateJwk.x),
    b64urlDecode(receiverPrivateJwk.y),
  );
  const sharedSecret = new Uint8Array(await crypto.subtle.deriveBits(
    { name: "ECDH", public: await crypto.subtle.importKey(
      "raw", senderPublic, { name: "ECDH", namedCurve: "P-256" }, false, [],
    ) },
    privKey, 256,
  ));
  const prk = await hkdfExtract(authSecret, sharedSecret);
  const keyInfo = concat(
    new TextEncoder().encode("Content-Encoding: aes128gcm"),
    new Uint8Array([0]), receiverPublicRaw, senderPublic,
  );
  const nonceInfo = concat(
    new TextEncoder().encode("Content-Encoding: nonce"),
    new Uint8Array([0]), receiverPublicRaw, senderPublic,
  );
  const cek = await hkdfExpand(prk, keyInfo, 16);
  const nonce = await hkdfExpand(prk, nonceInfo, 12);
  const aesKey = await crypto.subtle.importKey("raw", cek, { name: "AES-GCM" }, false, ["decrypt"]);
  const plain = new Uint8Array(await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: nonce }, aesKey, ciphertext,
  ));
  // sheshe 0x02 delimiter thake
  const end = plain[plain.length - 1] === 2 ? plain.length - 1 : plain.length;
  return new TextDecoder().decode(plain.subarray(0, end));
}
