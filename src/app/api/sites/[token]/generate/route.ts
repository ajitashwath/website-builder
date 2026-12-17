import { NextResponse } from "next/server";
import { generateSiteSpec } from "@/lib/generation";
import { siteSchema } from "@/lib/schemas";
import { getStore } from "@/lib/storage";

type Props = {
  params: Promise<{ token: string }>;
};

export async function POST(_request: Request, { params }: Props) {
  const { token } = await params;
  const store = getStore();

  try {
    const current = await store.getByEditToken(token);
    if (!current) {
      return NextResponse.json({ error: "We could not find this site." }, { status: 404 });
    }
    if (!current.profile.name.trim()) {
      return NextResponse.json({ error: "Add a business name first." }, { status: 400 });
    }

    const result = await generateSiteSpec(current.profile);
    const now = new Date().toISOString();
    const updated = siteSchema.parse({
      ...current,
      spec: { ...result.spec, theme: current.spec.theme, banner: current.spec.banner },
      generation: {
        source: result.source,
        model: result.model,
        generatedAt: now,
      },
      draft: { step: 8 },
      updatedAt: now,
    });
    if (!await store.saveIfCurrent(updated, current.updatedAt)) {
      return NextResponse.json({ error: "Your site changed while building. Reload and try again." }, { status: 409 });
    }
    return NextResponse.json({ ok: true, source: result.source });
  } catch (error) {
    console.error("Failed to generate site", error);
    return NextResponse.json(
      { error: "We could not build your site. Please try again." },
      { status: 500 },
    );
  }
}
