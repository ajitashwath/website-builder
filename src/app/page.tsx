import Image from "next/image";
import Link from "next/link";
import { TypePicker } from "@/components/builder/type-picker";
import { ArrowIcon } from "@/components/icons";
import { BUSINESS_TYPE_LABELS, getPhotoAlt } from "@/lib/site";
import { getThemeName } from "@/lib/themes";
import { getStore } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const sites = await getStore().listPublished();

  const featured = sites.find((site) => site.slug === "miras-hair-studio" && site.profile.photos.length);

  return (
    <main className="min-h-screen bg-canvas-cream font-saans text-editorial-ink">
      <div className="mx-auto w-full max-w-[var(--page-max-width)] px-5 py-5 md:px-10 md:py-8">
        <header className="flex items-center justify-between gap-4 border-b border-hairline pb-5">
          <Link
            href="/"
            aria-label="Shyft home"
            className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-violet"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-carbon text-sm font-light text-white">
              S
            </span>
            <span className="text-[19px] font-light tracking-[-0.04em]">Shyft</span>
          </Link>
          <a
            href="#demo-sites"
            className="rounded-md border border-hairline bg-pure-white px-3.5 py-2 text-[11px] font-medium text-editorial-ink transition-colors hover:bg-linen focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-violet"
          >
            See demo sites
          </a>
        </header>

        <section className="grid items-center gap-8 py-12 md:grid-cols-[1.1fr_1fr] md:gap-12 md:py-[var(--section-gap)]">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-medium font-saansmono uppercase tracking-caption text-electric-violet">
              <span className="h-1.5 w-1.5 rounded-md bg-carbon" aria-hidden="true" />
              Websites for local businesses
            </p>
            <h1 className="mt-4 max-w-[13ch] text-balance text-[clamp(3.375rem,7vw,5rem)] font-light leading-display-lg tracking-[-0.03em]">
              A website that feels like yours.
            </h1>
            <p className="mt-5 max-w-xl text-[16px] leading-7 text-graphite md:text-[17px] md:leading-8">
              Answer a few questions about your business. Shyft builds a site you can edit and share.
            </p>
            <a
              href="#start-heading"
              className="mt-6 inline-flex min-h-12 items-center gap-3 rounded-md bg-carbon px-5 text-body-sm font-medium text-pure-white hover:bg-iron focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-violet"
            >
              Build my site
              <span aria-hidden="true">↓</span>
            </a>
          </div>
          {featured && (
            <Link href={`/s/${featured.slug}`} className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-violet">
              <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-stone">
                <Image src={featured.profile.photos[0].url} alt={getPhotoAlt(featured.profile, featured.profile.photos[0])}
                  fill priority unoptimized sizes="(min-width: 768px) 48vw, 100vw" className="object-cover" />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 font-saansmono text-caption tracking-caption">
                <span>{featured.profile.name}</span>
                <span className="flex items-center gap-2 text-electric-violet">View site <ArrowIcon className="size-4" /></span>
              </div>
            </Link>
          )}
        </section>

        <section
          aria-labelledby="start-heading"
          className="rounded-md bg-linen p-[var(--card-padding)]"
        >
          <h2
            id="start-heading"
            tabIndex={-1}
            className="mt-2 scroll-mt-8 text-balance text-[1.75rem] font-light leading-[1.05] tracking-[-0.04em] md:text-[2.25rem]"
          >
            What kind of business do you run?
          </h2>
          <p className="mt-2 max-w-xl text-[15px] leading-6 text-graphite">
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
              <p className="text-[11px] font-medium font-saansmono uppercase tracking-caption text-electric-violet">
                Demo sites
              </p>
              <h2
                id="demo-sites-heading"
                className="mt-2 text-2xl font-light tracking-[-0.035em] md:text-3xl"
              >
                See a finished site.
              </h2>
            </div>
          </div>

          {sites.length === 0 ? (
            <p className="mt-8 rounded-md border border-hairline bg-pure-white px-5 py-6 text-graphite">
              No demo sites are available yet.
            </p>
          ) : (
            <ul className="mt-7 grid gap-5 md:mt-9 md:grid-cols-3">
              {sites.map((site) => {
                if (!site.slug) return null;
                const photo = site.profile.photos[0];
                return (
                  <li key={site.slug}>
                    <Link
                      href={`/s/${site.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-md border border-hairline bg-pure-white transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric-violet"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-linen">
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
                        <p className="text-[10px] font-medium font-saansmono uppercase tracking-caption text-electric-violet">
                          {BUSINESS_TYPE_LABELS[site.profile.type]} / {getThemeName(site.spec.theme)}
                        </p>
                        <h3 className="mt-2 text-xl font-light leading-tight tracking-[-0.03em]">
                          {site.profile.name}
                        </h3>
                        {site.profile.area ? (
                          <p className="mt-1 text-sm text-graphite">{site.profile.area}</p>
                        ) : null}
                        <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-editorial-ink">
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

      </div>
    </main>
  );
}
