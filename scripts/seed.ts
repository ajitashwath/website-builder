import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function main() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error(
      "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local before seeding Supabase.",
    );
    process.exit(1);
  }
  const { seedSites } = await import("../src/data/seeds");
  const { getStore } = await import("../src/lib/storage");
  const store = getStore();
  for (const site of seedSites) {
    await store.save(site);
    console.log(`Seeded ${site.slug}`);
  }
}

main().catch((error) => {
  console.error("Seed failed", error);
  process.exit(1);
});
