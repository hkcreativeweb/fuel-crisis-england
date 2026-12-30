/*
 * Admin password check and login sessions. No framework imports, so it can be
 * tested on its own; admin-auth.ts connects it to the cookie and database.
 */
import { argon2Sync, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hours

export type AdminSecrets = { passwordHash?: string; password?: string };

/** The same shape as redisWithStatus in redis.ts. */
export type Store = (command: (string | number)[]) => Promise<{ ok: true; result: unknown } | { ok: false }>;

// Argon2id settings from the OWASP minimum: 19 MiB, 2 passes, 1 lane.
const ARGON = { memory: 19456, passes: 2, parallelism: 1, tagLength: 32 };

function argon(password: string, salt: Buffer, memory: number, passes: number, parallelism: number): Buffer {
  return argon2Sync("argon2id", { message: password, nonce: salt, memory, passes, parallelism, tagLength: ARGON.tagLength });
}

/** "argon2id:memory:passes:lanes:salt:hash". Colons, because "$" is expanded in .env files. */
export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = argon(password, salt, ARGON.memory, ARGON.passes, ARGON.parallelism);
  return ["argon2id", ARGON.memory, ARGON.passes, ARGON.parallelism, salt.toString("base64url"), hash.toString("base64url")].join(":");
}

const sha256 = (value: string) => createHash("sha256").update(value).digest();

/** ADMIN_PASSWORD_HASH wins. ADMIN_PASSWORD is only used until a hash has been set. */
export function verifyAdminPassword(candidate: string, secrets: AdminSecrets): boolean {
  if (secrets.passwordHash) {
    const [kind, memory, passes, lanes, salt, hash] = secrets.passwordHash.trim().split(":");
    if (kind !== "argon2id" || !salt || !hash) return false;
    const expected = Buffer.from(hash, "base64url");
    try {
      const actual = argon(candidate, Buffer.from(salt, "base64url"), Number(memory), Number(passes), Number(lanes));
      return actual.length === expected.length && timingSafeEqual(actual, expected);
    } catch {
      return false;
    }
  }
  return !!secrets.password && timingSafeEqual(sha256(candidate), sha256(secrets.password));
}

const sessionKey = (token: string) => `fce:admin:session:${sha256(token).toString("hex")}`;

/** Ties a session to the current password, so changing it signs everyone out. Keyed by the token, which the database never holds. */
function stamp(token: string, secrets: AdminSecrets): string | null {
  const secret = secrets.passwordHash || secrets.password;
  return secret ? createHmac("sha256", token).update(secret).digest("hex") : null;
}

/** A new random token each login, or null if it couldn't be saved. */
export async function createSession(store: Store, secrets: AdminSecrets): Promise<string | null> {
  const token = randomBytes(32).toString("hex");
  const value = stamp(token, secrets);
  if (!value) return null;
  const saved = await store(["SET", sessionKey(token), value, "EX", SESSION_MAX_AGE_SECONDS]);
  return saved.ok ? token : null;
}

export async function isValidSession(store: Store, secrets: AdminSecrets, token: string | undefined): Promise<boolean> {
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return false;
  const expected = stamp(token, secrets);
  if (!expected) return false;
  const found = await store(["GET", sessionKey(token)]);
  return found.ok && found.result === expected;
}

export async function destroySession(store: Store, token: string | undefined): Promise<void> {
  if (token && /^[0-9a-f]{64}$/.test(token)) await store(["DEL", sessionKey(token)]);
}
