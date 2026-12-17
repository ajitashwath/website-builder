import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowIcon, CheckIcon } from "@/components/icons";
import { DAY_ORDER, getMainActionLabel } from "@/lib/questions";
import { DAY_LABELS, formatHours, getPhotoAlt } from "@/lib/site";
import { getStore } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Answers saved",
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ token: string }>;
};

function SummaryCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-md border border-hairline bg-pure-white p-5">
      <h2 className="text-[10px] font-medium font-saansmono uppercase tracking-caption text-electric-violet">{title}</h2>
      <div className="mt-3 text-[15px] leading-6 text-editorial-ink">{children}</div>
    </section>
  );
}

export default async function ReadyPage({ params }: Props) {
  const { token } = await params;
  const site = await getStore().getByEditToken(token);
  if (!site) notFound();

  const { profile } = site;
  const isLive = site.published && Boolean(site.slug);
  const hours = [...profile.hours].sort(
    (first, second) => DAY_ORDER.indexOf(first.day) - DAY_ORDER.indexOf(second.day),
  );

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
          Saved
        </span>
      </header>

      <main className="mx-auto w-full max-w-2xl px-5 pb-16 pt-6">
        <p className="text-[11px] font-medium font-saansmono uppercase tracking-caption text-electric-violet">Answers</p>
        <h1 className="mt-3 text-balance text-[2.1rem] font-light leading-[1.02] tracking-[-0.05em] md:text-[2.75rem]">
          That is everything we need.
        </h1>
        <p className="mt-3 text-[16px] leading-7 text-graphite">
          Your answers for {profile.name || "your business"} are saved. Keep this page&apos;s link
          private. It is your way back in.
        </p>
        <p className="mt-5 rounded-md border border-hairline bg-pure-white px-4 py-3.5 text-[14px] font-medium leading-5 text-editorial-ink">
          {isLive
            ? "Your site is live."
            : site.generation
              ? "Your site draft is ready. It is not public yet."
              : "Next: see your site. Your site is not public yet."}
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <SummaryCard title="Business">
            <p className="text-[18px] font-light leading-6 tracking-[-0.03em]">
              {profile.name || "Name not added"}
            </p>
            {profile.area ? <p className="mt-1 text-graphite">{profile.area}</p> : null}
            {profile.address ? <p className="mt-1 text-graphite">{profile.address}</p> : null}
            <p className="mt-3 text-[13px] text-graphite">
              Main button:{" "}
              <span className="font-medium text-editorial-ink">{getMainActionLabel(profile.mainAction)}</span>
            </p>
          </SummaryCard>

          <SummaryCard title="Services">
            {profile.services.length === 0 ? (
              <p className="text-graphite">Not added yet.</p>
            ) : (
              <ul className="space-y-2">
                {profile.services.map((service) => (
                  <li key={service.name} className="flex items-start justify-between gap-3">
                    <span className="font-medium">{service.name}</span>
                    {service.price ? (
                      <span className="shrink-0 rounded-md bg-linen px-2.5 py-0.5 text-[12px] font-medium">
                        {service.price}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </SummaryCard>

          <SummaryCard title="Opening hours">
            {hours.length === 0 ? (
              <p className="text-graphite">Not added yet.</p>
            ) : (
              <dl className="space-y-1.5">
                {hours.map((entry) => (
                  <div key={entry.day} className="flex items-center justify-between gap-3">
                    <dt className="font-medium">{DAY_LABELS[entry.day]}</dt>
                    <dd className="text-right text-graphite">{formatHours(entry)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </SummaryCard>

          <SummaryCard title="Contact">
            {!profile.phone && !profile.whatsapp ? (
              <p className="text-graphite">Not added yet.</p>
            ) : (
              <dl className="space-y-2.5">
                {profile.phone ? (
                  <div>
                    <dt className="text-[10px] font-medium font-saansmono uppercase tracking-caption text-graphite">
                      Phone
                    </dt>
                    <dd className="mt-0.5 font-medium">{profile.phone}</dd>
                  </div>
                ) : null}
                {profile.whatsapp ? (
                  <div>
                    <dt className="text-[10px] font-medium font-saansmono uppercase tracking-caption text-graphite">
                      WhatsApp
                    </dt>
                    <dd className="mt-0.5 font-medium">{profile.whatsapp}</dd>
                  </div>
                ) : null}
              </dl>
            )}
          </SummaryCard>

          <SummaryCard title="Photos">
            {profile.photos.length === 0 ? (
              <p className="text-graphite">Not added yet.</p>
            ) : (
              <>
                <p className="text-[13px] text-graphite">
                  {profile.photos.length} {profile.photos.length === 1 ? "photo" : "photos"} added
                </p>
                <ul className="mt-3 grid grid-cols-3 gap-2">
                  {profile.photos.map((photo, index) => (
                    <li
                      key={`${photo.url}-${index}`}
                      className="relative aspect-square overflow-hidden rounded-md border border-hairline bg-linen"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.url}
                        alt={getPhotoAlt(profile, photo)}
                        className="h-full w-full object-cover"
                      />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </SummaryCard>

          <SummaryCard title="What makes you different">
            {profile.strengths.length === 0 ? (
              <p className="text-graphite">Not added yet.</p>
            ) : (
              <ul className="space-y-2">
                {profile.strengths.map((strength) => (
                  <li key={strength} className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-linen text-iron">
                      <CheckIcon className="h-3 w-3" />
                    </span>
                    <span className="font-medium">{strength}</span>
                  </li>
                ))}
              </ul>
            )}
          </SummaryCard>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href={isLive && site.slug ? `/s/${site.slug}` : `/build/${token}/preview`}
            className="inline-flex h-14 items-center justify-center gap-2 rounded-md bg-carbon px-6 text-[15px] font-medium text-white transition-colors hover:bg-iron focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-violet"
          >
            {isLive ? "See my live site" : "See my site"}
            <ArrowIcon className="h-4 w-4" />
          </Link>
          <Link
            href={`/build/${token}?review=1`}
            className="inline-flex h-14 items-center justify-center rounded-md border border-hairline bg-pure-white px-6 text-[15px] font-medium text-editorial-ink transition-colors hover:bg-linen focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-violet"
          >
            Change my answers
          </Link>
        </div>
      </main>
    </div>
  );
}
