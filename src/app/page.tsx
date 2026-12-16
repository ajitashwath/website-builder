import Image from "next/image";
import Link from "next/link";
import { TypePicker } from "@/components/builder/type-picker";
import { ArrowIcon } from "@/components/icons";
import { BUSINESS_TYPE_LABELS, getPhotoAlt } from "@/lib/site";
import { getStore } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const sites = await getStore().listPublished();

  return (
    <main className="min-h-screen bg-cream font-sans text-ink">
      <div className="mx-auto w-full max-w-[1120px] px-5 py-8 md:px-10 md:py-12">
        <header className="flex items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="Shyft home"
            className="inline-flex items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-[11px] bg-clay text-sm font-extrabold text-white">
              S
            </span>
            <span className="text-[19px] font-extrabold tracking-[-0.04em]">Shyft</span>
          </Link>
          <a
            href="#demo-sites"
            className="rounded-full border border-line bg-paper px-3.5 py-2 text-[11px] font-semibold text-ink transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
          >
            See demo sites
          </a>
        </header>

        <section className="pb-9 pt-12 md:pb-12 md:pt-16">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">
            <span className="h-1.5 w-1.5 rounded-full bg-clay" aria-hidden="true" />
            Websites for local businesses
          </p>
          <h1 className="mt-4 max-w-[13ch] text-balance text-[clamp(2.45rem,9vw,4.7rem)] font-extrabold leading-[0.95] tracking-[-0.055em]">
            A website that feels like yours.
          </h1>
          <p className="mt-5 max-w-xl text-[16px] leading-7 text-fog md:text-[17px] md:leading-8">
            Answer a few simple questions. Shyft writes the words and builds the pages. No prompt
            writing.
          </p>
        </section>

        <section
          aria-labelledby="start-heading"
          className="rounded-[32px] border border-line bg-paper/60 p-5 md:p-8"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">
            Start here
          </p>
          <h2
            id="start-heading"
            className="mt-2 text-balance text-[1.75rem] font-extrabold leading-[1.05] tracking-[-0.04em] md:text-[2.25rem]"
          >
            What kind of business do you run?
          </h2>
          <p className="mt-2 max-w-xl text-[15px] leading-6 text-fog">
            Tap one to start. You can go back or skip at any time.
          </p>
          <div className="mt-6">
            <TypePicker />
          </div>
        </section>

        <section
          id="demo-sites"
          aria-labelledby="demo-sites-heading"
          className="scroll-mt-6 pt-14 md:pt-20"
        >
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">
                Demo sites
              </p>
              <h2
                id="demo-sites-heading"
                className="mt-2 text-2xl font-extrabold tracking-[-0.035em] md:text-3xl"
              >
                See a finished site.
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
                        {site.profile.area ? (
                          <p className="mt-1 text-sm text-fog">{site.profile.area}</p>
                        ) : null}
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
          Shyft demo. Three seed sites in the Calm theme.
        </footer>
      </div>
    </main>
  );
}
