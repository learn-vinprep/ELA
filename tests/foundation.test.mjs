import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
test("all required application entry points exist", () => {
  for (const path of ["app/layout.tsx","app/page.tsx","app/access/page.tsx","app/preview/page.tsx","app/preview/[role]/page.tsx","app/api/health/route.ts","docs/HOSTINGER.md","README.md."]) assert.ok(existsSync(path), path);
});
test("package exposes runtime and verification commands", () => {
  const pkg = JSON.parse(readFileSync("package.json","utf8"));
  assert.equal(pkg.scripts.build,"next build --webpack");
  assert.equal(pkg.scripts.start,"next start");
  assert.equal(pkg.private,true);
});
test("template contains no populated server secrets", () => {
  const env = readFileSync(".env.example","utf8");
  for (const key of ["SUPABASE_SECRET_KEY","OPENAI_API_KEY","PAYPAL_CLIENT_SECRET","PAYPAL_WEBHOOK_ID"]) assert.ok(env.split(/\r?\n/).includes(key+"="));
});
