import test from "node:test";
import assert from "node:assert/strict";
import { readJsonObject } from "../src/lib/server/read-body.ts";

const post = (body) => new Request("http://x", { method: "POST", body });

test("only a JSON object is accepted as a request body", async () => {
  for (const bad of ["null", "1", '"text"', "[]", "not json", ""]) assert.equal(await readJsonObject(post(bad)), null, bad);
  assert.deepEqual(await readJsonObject(post('{"a":1}')), { a: 1 });
});
