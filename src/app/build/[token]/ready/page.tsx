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
    <section className="rounded-[24px] border border-line bg-paper p-5 shadow-[0_18px_40px_-36px_rgba(37,33,27,0.45)]">
      <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-clay">{title}</h2>
      <div className="mt-3 text-[15px] leading-6 text-ink">{children}</div>
    </section>
  );
}

export default async function ReadyPage({ params }: Props) {
  const { token } = await params;
  const site = await getStore().getByEditToken(token);
  if (!site) notFound();

  const { profile } = site;
  const hours = [...profile.hours].sort(
    (first, second) => DAY_ORDER.indexOf(first.day) - DAY_ORDER.indexOf(second.day),
  );

  return (
    <div className="min-h-screen bg-cream font-sans text-ink">
      <header className="mx-auto flex h-14 w-full max-w-2xl items-center justify-between px-5">
        <Link
          href="/"
          aria-label="Shyft home"
          className="inline-flex items-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-[10px] bg-clay text-[12px] font-extrabold text-white">
            S
          </span>
          <span className="text-[17px] font-extrabold tracking-[-0.04em]">Shyft</span>
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-sage">
          <CheckIcon className="h-3 w-3" />
          Saved
        </span>
      </header>

      <main className="mx-auto w-full max-w-2xl px-5 pb-16 pt-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">Answers</p>
        <h1 className="mt-3 text-balance text-[2.1rem] font-extrabold leading-[1.02] tracking-[-0.05em] md:text-[2.75rem]">
          That is everything we need.
        </h1>
        <p className="mt-3 text-[16px] leading-7 text-fog">
          Your answers for {profile.name || "your business"} are saved. Keep this page&apos;s link
          private. It is your way back in.
        </p>
        <p className="mt-5 rounded-[22px] border border-line bg-paper px-4 py-3.5 text-[14px] font-semibold leading-5 text-ink">
          {site.generation
            ? "Your site draft is ready. It is not public yet."
            : "Next: see your site. Your site is not public yet."}
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <SummaryCard title="Business">
            <p className="text-[18px] font-extrabold leading-6 tracking-[-0.03em]">
              {profile.name || "Name not added"}
            </p>
            {profile.area ? <p className="mt-1 text-fog">{profile.area}</p> : null}
            {profile.address ? <p className="mt-1 text-fog">{profile.address}</p> : null}
            <p className="mt-3 text-[13px] text-fog">
              Main button:{" "}
              <span className="font-semibold text-ink">{getMainActionLabel(profile.mainAction)}</span>
            </p>
          </SummaryCard>

          <SummaryCard title="Services">
            {profile.services.length === 0 ? (
              <p className="text-fog">Not added yet.</p>
            ) : (
              <ul className="space-y-2">
                {profile.services.map((service) => (
                  <li key={service.name} className="flex items-start justify-between gap-3">
                    <span className="font-semibold">{service.name}</span>
                    {service.price ? (
                      <span className="shrink-0 rounded-full bg-sand px-2.5 py-0.5 text-[12px] font-bold">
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
              <p className="text-fog">Not added yet.</p>
            ) : (
              <dl className="space-y-1.5">
                {hours.map((entry) => (
                  <div key={entry.day} className="flex items-center justify-between gap-3">
                    <dt className="font-semibold">{DAY_LABELS[entry.day]}</dt>
                    <dd className="text-right text-fog">{formatHours(entry)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </SummaryCard>

          <SummaryCard title="Contact">
            {!profile.phone && !profile.whatsapp ? (
              <p className="text-fog">Not added yet.</p>
            ) : (
              <dl className="space-y-2.5">
                {profile.phone ? (
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-fog">
                      Phone
                    </dt>
                    <dd className="mt-0.5 font-semibold">{profile.phone}</dd>
                  </div>
                ) : null}
                {profile.whatsapp ? (
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-fog">
                      WhatsApp
                    </dt>
                    <dd className="mt-0.5 font-semibold">{profile.whatsapp}</dd>
                  </div>
                ) : null}
              </dl>
            )}
          </SummaryCard>

          <SummaryCard title="Photos">
            {profile.photos.length === 0 ? (
              <p className="text-fog">Not added yet.</p>
            ) : (
              <>
                <p className="text-[13px] text-fog">
                  {profile.photos.length} {profile.photos.length === 1 ? "photo" : "photos"} added
                </p>
                <ul className="mt-3 grid grid-cols-3 gap-2">
                  {profile.photos.map((photo, index) => (
                    <li
                      key={`${photo.url}-${index}`}
                      className="relative aspect-square overflow-hidden rounded-[14px] border border-line bg-sand"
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
              <p className="text-fog">Not added yet.</p>
            ) : (
              <ul className="space-y-2">
                {profile.strengths.map((strength) => (
                  <li key={strength} className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-soft text-sage">
                      <CheckIcon className="h-3 w-3" />
                    </span>
                    <span className="font-semibold">{strength}</span>
                  </li>
                ))}
              </ul>
            )}
          </SummaryCard>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href={`/build/${token}/preview`}
            className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-clay px-6 text-[15px] font-bold text-white shadow-[0_16px_30px_-16px_rgba(168,67,42,0.8)] transition-colors hover:bg-clay-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
          >
            See my site
            <ArrowIcon className="h-4 w-4" />
          </Link>
          <Link
            href={`/build/${token}?review=1`}
            className="inline-flex h-14 items-center justify-center rounded-full border border-line bg-paper px-6 text-[15px] font-bold text-ink transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
          >
            Change my answers
          </Link>
        </div>
      </main>
    </div>
  );
}
