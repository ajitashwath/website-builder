import { NextResponse } from "next/server";
import { siteSchema } from "@/lib/schemas";
import { slugify, uniqueSlug } from "@/lib/slug";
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
    if (!current.generation && !current.published) {
      return NextResponse.json({ error: "Build your site first." }, { status: 400 });
    }

    const base = slugify(current.profile.name) || current.profile.type;
    const slug = current.slug ?? (await uniqueSlug(store, base, current.editToken));
    const updated = siteSchema.parse({
      ...current,
      slug,
      published: true,
      updatedAt: new Date().toISOString(),
    });
    await store.save(updated);
    return NextResponse.json({ ok: true, slug });
  } catch (error) {
    console.error("Failed to publish site", error);
    return NextResponse.json(
      { error: "We could not publish your site. Please try again." },
      { status: 500 },
    );
  }
}
