import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { PATCH as updateDashboard } from "@/app/api/sites/[token]/dashboard/route";
import { POST as regenerate } from "@/app/api/sites/[token]/generate/route";
import { seedSites } from "@/data/seeds";
import { localStore } from "@/lib/storage/local";

test("a dashboard notice and chosen look survive regeneration", async (t) => {
  const directory = await mkdtemp(path.join(tmpdir(), "shyft-regression-"));
  const env = { SHYFT_DATA_DIR: directory, GEMINI_API_KEY: "", SUPABASE_SERVICE_ROLE_KEY: "" };
  for (const [key, value] of Object.entries(env)) {
    const original = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (original === undefined) delete process.env[key];
      else process.env[key] = original;
    });
  }
  t.after(() => rm(directory, { recursive: true, force: true }));

  const seed = seedSites.find((site) => site.spec.theme === "bold");
  assert.ok(seed?.slug);
  const context = { params: Promise.resolve({ token: seed.editToken }) };
  const banner = { kind: "notice", text: "Saturday appointments available" };
  const request = () => new Request("http://localhost/dashboard", {
    method: "PATCH",
    headers: { "Content-Type": "application/json", "If-Match": seed.updatedAt },
    body: JSON.stringify({ field: "banner", value: banner }),
  });
  assert.equal((await updateDashboard(request(), context)).status, 200);
  assert.equal((await updateDashboard(request(), context)).status, 409);
  const result = await regenerate(new Request("http://localhost/generate", { method: "POST" }), context);
  assert.equal(result.status, 200);
  const published = await localStore.getPublishedBySlug(seed.slug);
  assert.ok(published);
  assert.deepEqual(published.spec.banner, banner);
  assert.equal(published.spec.theme, "bold");
  assert.deepEqual(published.profile, seed.profile);
});
