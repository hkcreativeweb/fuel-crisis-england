// Prints an Argon2id hash to paste into Vercel as ADMIN_PASSWORD_HASH. The password is not shown or saved.
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { hashPassword } from "../src/lib/server/admin-session.ts";

let hide = false;
const output = new Writable({ write: (chunk, _, done) => { if (!hide) process.stdout.write(chunk); done(); } });
const rl = createInterface({ input: process.stdin, output, terminal: true });
rl.question("New admin password (12 characters or more): ", (password) => {
  rl.close();
  process.stdout.write("\n");
  if (password.length < 12) {
    console.error("Too short. Nothing was created.");
    process.exitCode = 1;
    return;
  }
  console.log(`\nADMIN_PASSWORD_HASH=${hashPassword(password)}`);
});
hide = true;
