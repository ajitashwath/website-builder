import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GenerateSiteButton } from "@/components/builder/generate-site-button";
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

  return (
    <div className="min-h-screen bg-cream font-sans text-ink">
      <div className="sticky top-0 z-[60] border-b border-white/10 bg-ink text-paper">
        <div className="mx-auto flex h-14 w-full max-w-[1120px] items-center justify-between gap-3 px-4 md:px-10">
          <div className="flex min-w-0 items-center gap-2">
            <span className="rounded-full bg-paper/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-paper">
              Preview
            </span>
            <span className="hidden truncate text-[13px] font-medium text-paper/70 sm:block">
              Not public yet
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={`/build/${token}/ready`}
              className="rounded-full px-3 py-2 text-[12px] font-semibold text-paper/75 transition-colors hover:bg-white/10 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
            >
              Answers
            </Link>
            <Link
              href={`/build/${token}?review=1`}
              className="rounded-full border border-white/20 px-3 py-2 text-[12px] font-semibold text-paper transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
            >
              Edit answers
            </Link>
          </div>
        </div>
      </div>

      {site.generation ? (
        <SiteRenderer site={site} />
      ) : (
        <main className="mx-auto w-full max-w-xl px-5 py-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">
            Almost there
          </p>
          <h1 className="mt-3 text-balance text-[2rem] font-extrabold leading-[1.05] tracking-[-0.045em] text-ink md:text-[2.5rem]">
            Your answers are saved.
          </h1>
          <p className="mt-3 text-[16px] leading-7 text-fog">
            Build your site to see the first draft. It is not public yet.
          </p>
          <div className="mt-7">
            <GenerateSiteButton token={token} />
          </div>
          <Link
            href={`/build/${token}?review=1`}
            className="mt-5 inline-flex text-[14px] font-semibold text-fog underline decoration-line underline-offset-4 hover:text-ink"
          >
            Change my answers
          </Link>
        </main>
      )}
    </div>
  );
}
