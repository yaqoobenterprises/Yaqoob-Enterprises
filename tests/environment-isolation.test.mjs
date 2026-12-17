import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

function readConfiguration(url, key) {
  const env = { ...process.env };
  delete env.NEXT_PUBLIC_SUPABASE_URL;
  delete env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (url !== undefined) env.NEXT_PUBLIC_SUPABASE_URL = url;
  if (key !== undefined) env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = key;
  const result = spawnSync(process.execPath, ["--experimental-strip-types", "--input-type=module", "-e",
    "import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './lib/env.ts'; console.log(JSON.stringify([SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY]));"], { env, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

test("missing or incomplete configuration cannot reach the production database", () => {
  for (const [url, key] of [[undefined, undefined], ["https://example.supabase.co", undefined], [undefined, "test-key"]]) {
    const [actualUrl, actualKey] = readConfiguration(url, key);
    assert.equal(new URL(actualUrl).hostname, "127.0.0.1");
    assert.equal(actualKey, "unconfigured-local-only");
  }
});

test("explicit isolated configuration is preserved", () => {
  assert.deepEqual(readConfiguration("http://127.0.0.1:54321", "disposable-key"), ["http://127.0.0.1:54321", "disposable-key"]);
});
