import "server-only";
import { cookies } from "next/headers";
import { redisWithStatus } from "@/lib/server/redis";
import { SESSION_MAX_AGE_SECONDS, createSession, destroySession, isValidSession, verifyAdminPassword } from "@/lib/server/admin-session";

export const ADMIN_SESSION_COOKIE = "fce_admin_session";

const secrets = () => ({ passwordHash: process.env.ADMIN_PASSWORD_HASH, password: process.env.ADMIN_PASSWORD });

export function verifyPassword(candidate: string): boolean {
  return verifyAdminPassword(candidate, secrets());
}

export async function createAdminSession(): Promise<{ name: string; value: string; maxAge: number } | null> {
  const token = await createSession(redisWithStatus, secrets());
  return token ? { name: ADMIN_SESSION_COOKIE, value: token, maxAge: SESSION_MAX_AGE_SECONDS } : null;
}

async function cookieToken(): Promise<string | undefined> {
  return (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
}

export async function isAdminRequest(): Promise<boolean> {
  return isValidSession(redisWithStatus, secrets(), await cookieToken());
}

/** Deletes the session in the database, so a copied cookie stops working too. */
export async function endAdminSession(): Promise<void> {
  await destroySession(redisWithStatus, await cookieToken());
}
