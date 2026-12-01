// Sets a new NextPay password and signs out every device.
// Run inside the container (Coolify: the app's Terminal tab): node scripts/reset-password.mjs
import { createInterface } from "node:readline";
import { hash } from "@node-rs/argon2";
import Database from "better-sqlite3";

const path = process.env.DATABASE_PATH ?? "./data/nextpay.db";

const rl = createInterface({ input: process.stdin, output: process.stdout });
// Keep typed characters off the screen.
rl._writeToOutput = () => {};
const lines = rl[Symbol.asyncIterator]();

async function askHidden(question) {
  process.stdout.write(question);
  const { value } = await lines.next();
  process.stdout.write("\n");
  return value ?? "";
}

function fail(message) {
  rl.close();
  console.error(message);
  process.exit(1);
}

const db = new Database(path, { fileMustExist: true });
const user = db.prepare("select id from user where id = 1").get();
if (!user) fail("No password is set yet. Open the app to create one.");

const password = await askHidden("New password: ");
if (password.length < 8 || password.length > 200)
  fail("Use 8 to 200 characters.");
if ((await askHidden("Confirm password: ")) !== password)
  fail("Passwords don't match.");

rl.close();
const passwordHash = await hash(password);
db.transaction(() => {
  db.prepare("update user set password_hash = ? where id = 1").run(
    passwordHash,
  );
  db.prepare("delete from session").run();
})();
console.log("Password changed. Every device is signed out.");
