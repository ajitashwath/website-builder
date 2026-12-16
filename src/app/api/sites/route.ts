import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { businessTypeSchema, siteSchema, type BusinessType } from "@/lib/schemas";
import { getStore } from "@/lib/storage";

const createSchema = z.object({
  type: businessTypeSchema,
});

function newDraft(type: BusinessType, editToken: string, now: string) {
  return {
    editToken,
    published: false,
    draft: { step: 0 },
    createdAt: now,
    updatedAt: now,
    profile: {
      type,
      name: "",
      area: "",
      services: [],
      hours: [],
      photos: [],
      strengths: [],
      mainAction: "call",
    },
    spec: {
      theme: "calm",
      sections: ["hero"],
      copy: {
        hero: {
          eyebrow: "Your business",
          headline: "Your business",
          body: "Your site is being prepared.",
        },
      },
      banner: { kind: "none", text: "" },
    },
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Pick a business type to start." }, { status: 400 });
  }
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Pick a business type to start." }, { status: 400 });
  }

  const editToken = randomBytes(24).toString("base64url");
  const now = new Date().toISOString();
  try {
    const site = siteSchema.parse(newDraft(parsed.data.type, editToken, now));
    await getStore().save(site);
  } catch (error) {
    console.error("Failed to create draft", error);
    return NextResponse.json(
      { error: "We could not start your site. Please try again." },
      { status: 500 },
    );
  }
  return NextResponse.json({ token: editToken }, { status: 201 });
}
