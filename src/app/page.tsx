import Image from "next/image";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { BUSINESS_TYPE_LABELS, getPhotoAlt } from "@/lib/site";
import { store } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const sites = await store.listPublished();

  return (
    <main className="min-h-screen bg-cream font-sans text-ink">
      <div className="mx-auto w-full max-w-[1120px] px-5 py-8 md:px-10 md:py-12">
        <header className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-[11px] bg-clay text-sm font-extrabold text-white">
              S
            </span>
            <span className="text-[19px] font-extrabold tracking-[-0.04em]">Shyft</span>
          </Link>
          <span className="rounded-full border border-line bg-paper px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-fog">
            Calm theme
          </span>
        </header>

        <section className="pb-10 pt-14 md:pb-16 md:pt-20">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">
            <span className="h-1.5 w-1.5 rounded-full bg-clay" aria-hidden="true" />
            Websites for local businesses
          </p>
          <h1 className="mt-4 max-w-[13ch] text-balance text-[clamp(2.6rem,9vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.055em]">
            A website that feels like yours.
          </h1>
          <p className="mt-5 max-w-xl text-[17px] leading-8 text-fog">
            Owners answer a few simple questions. Shyft writes the words and builds the pages. No
            prompt writing.
          </p>
        </section>

        <section aria-labelledby="demo-sites">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">
                Demo sites
              </p>
              <h2
                id="demo-sites"
                className="mt-2 text-2xl font-extrabold tracking-[-0.035em] md:text-3xl"
              >
                Three local businesses, live.
              </h2>
            </div>
            <p className="hidden text-sm text-fog sm:block">Rendered from seed data.</p>
          </div>

          {sites.length === 0 ? (
            <p className="mt-8 rounded-[24px] border border-line bg-paper px-5 py-6 text-fog">
              No demo sites are available yet.
            </p>
          ) : (
            <ul className="mt-7 grid gap-5 md:mt-9 md:grid-cols-3">
              {sites.map((site) => {
                if (!site.slug) return null;
                const photo = site.profile.photos[0];
                return (
                  <li key={site.editToken}>
                    <Link
                      href={`/s/${site.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-line bg-paper shadow-[0_24px_50px_-40px_rgba(37,33,27,0.5)] transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
                        {photo ? (
                          <Image
                            src={photo.url}
                            alt={getPhotoAlt(site.profile, photo)}
                            fill
                            unoptimized
                            sizes="(min-width: 768px) 33vw, 100vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : null}
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-clay">
                          {BUSINESS_TYPE_LABELS[site.profile.type]}
                        </p>
                        <h3 className="mt-2 text-xl font-extrabold leading-tight tracking-[-0.03em]">
                          {site.profile.name}
                        </h3>
                        <p className="mt-1 text-sm text-fog">{site.profile.area}</p>
                        <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-ink">
                          View site
                          <ArrowIcon className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <footer className="mt-14 border-t border-line pt-6 text-sm text-fog md:mt-20">
          Shyft demo. One theme, three seed businesses.
        </footer>
      </div>
    </main>
  );
}
