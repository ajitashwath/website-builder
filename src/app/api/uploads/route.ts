import { NextResponse } from "next/server";
import { getStore } from "@/lib/storage";

const MAX_BYTES = 4 * 1024 * 1024;
const UPLOAD_ERROR = "That photo did not upload. Please try again.";

function extensionFor(type: string): "jpg" | "png" | "webp" | null {
  if (type === "image/jpeg") return "jpg";
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  return null;
}

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: UPLOAD_ERROR }, { status: 400 });
  }

  const token = form.get("token");
  const file = form.get("file");
  if (typeof token !== "string" || !(file instanceof File)) {
    return NextResponse.json({ error: UPLOAD_ERROR }, { status: 400 });
  }

  const ext = extensionFor(file.type);
  if (!ext || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Use a JPEG, PNG or WebP photo under 4 MB." },
      { status: 400 },
    );
  }

  const store = getStore();
  try {
    const site = await store.getByEditToken(token);
    if (!site) {
      return NextResponse.json({ error: "We could not find this site." }, { status: 404 });
    }
    const contentType = file.type as "image/jpeg" | "image/png" | "image/webp";
    const { url } = await store.putPhoto({
      bytes: await file.arrayBuffer(),
      contentType,
      ext,
    });
    return NextResponse.json({ url });
  } catch (error) {
    console.error("Photo upload failed", error);
    return NextResponse.json({ error: UPLOAD_ERROR }, { status: 500 });
  }
}
