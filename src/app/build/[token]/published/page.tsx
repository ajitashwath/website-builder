import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import QRCode from "qrcode";
import { CopyLinkButton } from "@/components/builder/copy-link-button";
import { ArrowIcon, CheckIcon, WhatsAppIcon } from "@/components/icons";
import { getStore } from "@/lib/storage";
import { getBaseUrl } from "@/lib/url";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your site is live",
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ token: string }>;
};

export default async function PublishedPage({ params }: Props) {
  const { token } = await params;
  const site = await getStore().getByEditToken(token);
  if (!site) notFound();
  if (!site.published || !site.slug) redirect(`/build/${token}/preview`);

  const baseUrl = await getBaseUrl();
  const url = `${baseUrl}/s/${site.slug}`;
  let qrDataUrl: string | null = null;
  try {
    qrDataUrl = await QRCode.toDataURL(url, {
      width: 480,
      margin: 1,
      color: { dark: "#25211b", light: "#fffdf8" },
    });
  } catch (error) {
    console.error("QR code generation failed", error);
  }
  const whatsAppHref = `https://wa.me/?text=${encodeURIComponent(`Take a look at my new website: ${url}`)}`;

  return (
    <div className="min-h-screen bg-canvas-cream font-saans text-editorial-ink">
      <header className="mx-auto flex h-14 w-full max-w-2xl items-center justify-between px-5">
        <Link
          href="/"
          aria-label="Shyft home"
          className="inline-flex items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-violet"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-carbon text-[12px] font-light text-white">
            S
          </span>
          <span className="text-[17px] font-light tracking-[-0.04em]">Shyft</span>
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-md bg-linen px-3 py-1.5 text-[10px] font-medium font-saansmono uppercase tracking-caption text-iron">
          <CheckIcon className="h-3 w-3" />
          Live
        </span>
      </header>

      <main className="mx-auto w-full max-w-2xl px-5 pb-16 pt-6">
        <p className="text-[11px] font-medium font-saansmono uppercase tracking-caption text-electric-violet">Published</p>
        <h1 className="mt-3 text-balance text-[2.1rem] font-light leading-[1.02] tracking-[-0.05em] md:text-[2.75rem]">
          Your site is live.
        </h1>
        <p className="mt-3 text-[16px] leading-7 text-graphite">
          Share it with customers. Anyone with the link can see it.
        </p>

        <section className="mt-6 rounded-md border border-hairline bg-pure-white p-5">
          <h2 className="text-[10px] font-medium font-saansmono uppercase tracking-caption text-electric-violet">
            Your link
          </h2>
          <p className="mt-3 break-all rounded-md bg-canvas-cream px-4 py-3 text-[14px] font-medium leading-6 text-editorial-ink">
            {url}
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <CopyLinkButton url={url} />
            <Link
              href={`/s/${site.slug}`}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-carbon px-5 text-[14px] font-medium text-white transition-colors hover:bg-iron focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-violet"
            >
              Open site
              <ArrowIcon className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <section className="rounded-md border border-hairline bg-pure-white p-5">
            <h2 className="text-[10px] font-medium font-saansmono uppercase tracking-caption text-electric-violet">
              QR code
            </h2>
            {qrDataUrl ? (
              <>
                <div className="mt-3 flex justify-center rounded-md bg-canvas-cream p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrDataUrl} alt={`QR code for ${url}`} className="h-44 w-44" />
                </div>
                <p className="mt-3 text-center text-[13px] leading-5 text-graphite">
                  Scan to open your site.
                </p>
                <a
                  href={qrDataUrl}
                  download={`${site.slug}-qr.png`}
                  className="mt-3 flex h-11 items-center justify-center rounded-md border border-hairline bg-pure-white px-4 text-[13px] font-medium text-editorial-ink transition-colors hover:bg-linen focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-violet"
                >
                  Download QR
                </a>
              </>
            ) : (
              <p className="mt-3 text-[14px] leading-6 text-graphite">
                The QR code is not ready right now. You can still share the link.
              </p>
            )}
          </section>

          <section className="rounded-md border border-hairline bg-pure-white p-5">
            <h2 className="text-[10px] font-medium font-saansmono uppercase tracking-caption text-electric-violet">
              Share
            </h2>
            <p className="mt-3 text-[14px] leading-6 text-graphite">
              Send your site to customers on WhatsApp.
            </p>
            <a
              href={whatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex h-12 items-center justify-center gap-2 rounded-md bg-iron px-5 text-[14px] font-medium text-white transition-colors hover:bg-iron/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-iron"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Share on WhatsApp
            </a>
            <p className="mt-3 text-[13px] leading-5 text-graphite">
              Keep your edit link private. It is your way back in.
            </p>
          </section>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href={`/dashboard/${token}`} className="inline-flex h-14 items-center justify-center rounded-md bg-editorial-ink px-6 text-[15px] font-medium text-pure-white">
            Owner dashboard
          </Link>
          <Link
            href={`/build/${token}?review=1`}
            className="inline-flex h-14 items-center justify-center rounded-md border border-hairline bg-pure-white px-6 text-[15px] font-medium text-editorial-ink transition-colors hover:bg-linen focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-violet"
          >
            Edit answers
          </Link>
          <Link
            href={`/build/${token}/preview`}
            className="inline-flex h-14 items-center justify-center rounded-md border border-hairline bg-pure-white px-6 text-[15px] font-medium text-editorial-ink transition-colors hover:bg-linen focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-violet"
          >
            Back to preview
          </Link>
        </div>
      </main>
    </div>
  );
}
