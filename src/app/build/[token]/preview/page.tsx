import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GenerateSiteButton } from "@/components/builder/generate-site-button";
import { PreviewShell } from "@/components/builder/preview-shell";
import { SiteRenderer } from "@/components/site-renderer";
import { getStore } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Preview your site",
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ token: string }>;
};

export default async function PreviewPage({ params }: Props) {
  const { token } = await params;
  const site = await getStore().getByEditToken(token);
  if (!site) notFound();
  const isLive = site.published && Boolean(site.slug);
  const hasSite = Boolean(site.generation) || site.published;

  return (
    <PreviewShell token={token} site={site} isLive={isLive} hasSite={hasSite}>
      {hasSite ? (
        <SiteRenderer site={site} editable />
      ) : (
        <main className="mx-auto w-full max-w-xl px-5 py-16">
          <p className="text-[11px] font-medium font-saansmono uppercase tracking-caption text-electric-violet">
            Almost there
          </p>
          <h1 className="mt-3 text-balance text-[2rem] font-light leading-[1.05] tracking-[-0.045em] text-editorial-ink md:text-[2.5rem]">
            Your answers are saved.
          </h1>
          <p className="mt-3 text-[16px] leading-7 text-graphite">
            Build your site to see the first draft. It is not public yet.
          </p>
          <div className="mt-7">
            <GenerateSiteButton token={token} />
          </div>
          <Link
            href={`/build/${token}?review=1`}
            className="mt-5 inline-flex text-[14px] font-medium text-graphite underline decoration-hairline underline-offset-4 hover:text-editorial-ink"
          >
            Change my answers
          </Link>
        </main>
      )}
    </PreviewShell>
  );
}