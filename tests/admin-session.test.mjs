import test from "node:test";
import assert from "node:assert/strict";
import { createSession, destroySession, hashPassword, isValidSession, verifyAdminPassword } from "../src/lib/server/admin-session.ts";

function fakeStore() {
  const data = new Map();
  return async ([command, key, value]) => {
    if (command === "SET") data.set(key, value);
    if (command === "DEL") data.delete(key);
    return { ok: true, result: command === "GET" ? (data.get(key) ?? null) : "OK" };
  };
}

test("Argon2id password hash accepts only the right password", () => {
  const passwordHash = hashPassword("correct horse battery");
  assert.match(passwordHash, /^argon2id:19456:2:1:/);
  assert.equal(verifyAdminPassword("correct horse battery", { passwordHash }), true);
  assert.equal(verifyAdminPassword("wrong", { passwordHash }), false);
  // Once a hash is set, the old plain password no longer works.
  assert.equal(verifyAdminPassword("old", { passwordHash, password: "old" }), false);
  assert.equal(verifyAdminPassword("x", {}), false);
});

test("sessions are random and end at logout or a password change", async () => {
  const store = fakeStore();
  const secrets = { password: "first password" };
  const a = await createSession(store, secrets);
  const b = await createSession(store, secrets);
  assert.notEqual(a, b);
  assert.equal(await isValidSession(store, secrets, a), true);
  assert.equal(await isValidSession(store, secrets, "0".repeat(64)), false);
  assert.equal(await isValidSession(store, { password: "new password" }, a), false);
  await destroySession(store, a);
  assert.equal(await isValidSession(store, secrets, a), false);
  assert.equal(await isValidSession(store, secrets, b), true);
});

test("no session is valid when the database is unreachable", async () => {
  const down = async () => ({ ok: false });
  assert.equal(await createSession(down, { password: "p" }), null);
  assert.equal(await isValidSession(down, { password: "p" }, "0".repeat(64)), false);
});
