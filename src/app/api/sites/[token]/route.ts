import { NextResponse } from "next/server";
import { z } from "zod";
import { businessProfileSchema, draftSchema, siteSchema, siteSpecSchema } from "@/lib/schemas";
import { getStore } from "@/lib/storage";

const patchSchema = z.object({
  profile: businessProfileSchema.optional(),
  spec: siteSpecSchema.optional(),
  draft: draftSchema.optional(),
});

type Props = {
  params: Promise<{ token: string }>;
};

export async function PATCH(request: Request, { params }: Props) {
  const { token } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "We could not save that. Please try again." }, { status: 400 });
  }
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your answers and try again." },
      { status: 400 },
    );
  }

  const store = getStore();
  try {
    const current = await store.getByEditToken(token);
    if (!current) {
      return NextResponse.json({ error: "We could not find this site." }, { status: 404 });
    }
    const updated = siteSchema.parse({
      ...current,
      profile: parsed.data.profile ?? current.profile,
      spec: parsed.data.spec ?? current.spec,
      draft: parsed.data.draft ?? current.draft,
      updatedAt: new Date().toISOString(),
    });
    await store.save(updated);
    return NextResponse.json({ ok: true, updatedAt: updated.updatedAt });
  } catch (error) {
    console.error("Failed to update draft", error);
    return NextResponse.json(
      { error: "We could not save your answers. Check your connection and try again." },
      { status: 500 },
    );
  }
}
