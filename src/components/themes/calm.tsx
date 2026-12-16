import Image from "next/image";
import Link from "next/link";
import { ActionIcon, ArrowIcon, CheckIcon, ClockIcon, MegaphoneIcon } from "@/components/icons";
import type { SectionId, Site } from "@/lib/schemas";
import {
  DAY_LABELS,
  formatHours,
  getActiveBanner,
  getContactRows,
  getPhotoAlt,
  getPrimaryAction,
  getQuickAction,
  getRenderableSections,
  type SiteAction,
} from "@/lib/site";

const SHELL = "mx-auto w-full max-w-[1120px] px-5 md:px-10";

function ActionButton({
  action,
  tone = "clay",
}: {
  action: SiteAction;
  tone?: "clay" | "paper";
}) {
  const external = action.external
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
  const colors =
    tone === "clay"
      ? "bg-clay text-white hover:bg-clay-dark focus-visible:outline-clay"
      : "bg-paper text-ink hover:bg-sand focus-visible:outline-paper";
  return (
    <a
      href={action.href}
      {...external}
      className={`inline-flex h-14 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-bold tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${colors}`}
    >
      <span>{action.label}</span>
      <ArrowIcon className="h-4 w-4" />
    </a>
  );
}

function Photo({
  src,
  alt,
  className,
  sizes,
  eager = false,
}: {
  src: string;
  alt: string;
  className: string;
  sizes: string;
  eager?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden bg-sand ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        className="object-cover"
      />
    </div>
  );
}

function SectionHead({
  kicker,
  heading,
  intro,
}: {
  kicker: string;
  heading: string;
  intro?: string;
}) {
  return (
    <div className="md:grid md:grid-cols-[0.85fr_1.15fr] md:items-end md:gap-10">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">{kicker}</p>
        <h2 className="mt-2 text-balance text-[2rem] font-extrabold leading-[1.02] tracking-[-0.04em] text-ink md:text-[2.75rem]">
          {heading}
        </h2>
      </div>
      {intro ? (
        <p className="mt-3 max-w-xl text-[16px] leading-7 text-fog md:mt-0">{intro}</p>
      ) : null}
    </div>
  );
}

export function CalmSite({ site }: { site: Site }) {
  const { profile, spec } = site;
  const copy = spec.copy;
  const visible = getRenderableSections(profile, spec);
  const has = (id: SectionId) => visible.includes(id);
  const photos = profile.photos.map((photo) => ({
    ...photo,
    alt: getPhotoAlt(profile, photo),
  }));
  const heroPhoto = photos[0];
  const action = getPrimaryAction(profile);
  const quickAction = action ? getQuickAction(profile, action) : null;
  const banner = getActiveBanner(spec.banner);
  const rows = getContactRows(profile);

  return (
    <div className="min-h-screen bg-cream font-sans text-ink">
      <header className={`${SHELL} flex items-start justify-between gap-4 pt-6 md:pt-8`}>
        <p className="max-w-[65%] text-[15px] font-extrabold leading-5 tracking-[-0.03em] text-ink md:text-[17px]">
          {profile.name}
        </p>
        {profile.area ? (
          <p className="shrink-0 pt-0.5 text-right text-[10px] font-semibold uppercase leading-4 tracking-[0.16em] text-fog md:text-[11px]">
            {profile.area}
          </p>
        ) : null}
      </header>

      {banner ? (
        <div className={`${SHELL} pt-5`}>
          <div
            role="status"
            className={`flex items-start gap-3 rounded-[22px] px-4 py-3.5 text-[14px] font-semibold leading-5 ${
              banner.kind === "closed" ? "bg-clay text-white" : "bg-ink text-paper"
            }`}
          >
            {banner.kind === "closed" ? (
              <ClockIcon className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <MegaphoneIcon className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <p>{banner.text}</p>
          </div>
        </div>
      ) : null}

      {has("hero") ? (
        <section className={`${SHELL} pb-4 pt-10 md:pb-12 md:pt-16`}>
          <div
            className={
              heroPhoto
                ? "md:grid md:grid-cols-[1.02fr_0.98fr] md:items-center md:gap-12"
                : "md:max-w-3xl"
            }
          >
            <div>
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-clay">
                <span className="h-1.5 w-1.5 rounded-full bg-clay" aria-hidden="true" />
                {copy.hero.eyebrow}
              </p>
              <h1 className="mt-4 text-balance text-[clamp(2.35rem,10.5vw,4.15rem)] font-extrabold leading-[0.97] tracking-[-0.055em] text-ink">
                {copy.hero.headline}
              </h1>
              <p className="mt-5 max-w-[34rem] text-[17px] leading-7 text-fog md:mt-6 md:text-lg md:leading-8">
                {copy.hero.body}
              </p>
              {action ? (
                <div className="mt-7 hidden md:block">
                  <ActionButton action={action} />
                </div>
              ) : null}
            </div>
            {heroPhoto ? (
              <Photo
                src={heroPhoto.url}
                alt={heroPhoto.alt}
                sizes="(min-width: 768px) 46vw, 100vw"
                eager
                className="mt-8 aspect-[4/5] rounded-[32px] md:mt-0 md:rounded-[40px]"
              />
            ) : null}
          </div>
        </section>
      ) : null}

      {has("services") && copy.services ? (
        <section className={`${SHELL} mt-14 md:mt-24`}>
          <SectionHead
            kicker="Services"
            heading={copy.services.heading}
            intro={copy.services.intro}
          />
          <ul className="mt-7 grid gap-3 md:mt-10 md:grid-cols-2">
            {profile.services.map((service, index) => (
              <li
                key={`${service.name}-${index}`}
                className="flex items-start justify-between gap-4 rounded-[22px] border border-line bg-paper px-5 py-5 shadow-[0_18px_40px_-36px_rgba(37,33,27,0.55)]"
              >
                <span className="text-[16px] font-bold leading-6 text-ink">{service.name}</span>
                {service.price ? (
                  <span className="shrink-0 rounded-full bg-sand px-3 py-1 text-[13px] font-bold leading-5 text-ink">
                    {service.price}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {has("offer") && copy.offer && profile.offer ? (
        <section className={`${SHELL} mt-14 md:mt-24`}>
          <div className="relative overflow-hidden rounded-[32px] bg-clay px-6 py-8 text-white md:grid md:grid-cols-[0.85fr_1.15fr] md:items-center md:gap-10 md:rounded-[40px] md:px-12 md:py-12">
            <div
              className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[28px] border-white/10"
              aria-hidden="true"
            />
            <div className="relative">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/75">
                {copy.offer.heading}
              </p>
              <h2 className="mt-3 text-balance text-[2rem] font-extrabold leading-[1.02] tracking-[-0.04em] md:text-[2.7rem]">
                {profile.offer.title}
              </h2>
            </div>
            <div className="relative mt-4 md:mt-0">
              {copy.offer.intro ? (
                <p className="text-[16px] font-semibold leading-7 text-white">
                  {copy.offer.intro}
                </p>
              ) : null}
              <p className="mt-1.5 text-[16px] leading-7 text-white/85">{profile.offer.body}</p>
            </div>
          </div>
        </section>
      ) : null}

      {has("about") && copy.about ? (
        <section className={`${SHELL} mt-14 md:mt-24`}>
          <div className="md:grid md:grid-cols-[0.85fr_1.15fr] md:gap-12">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">About</p>
              <h2 className="mt-2 text-balance text-[2rem] font-extrabold leading-[1.02] tracking-[-0.04em] text-ink md:text-[2.75rem]">
                {copy.about.heading}
              </h2>
            </div>
            <div className="mt-4 md:mt-0">
              <p className="text-[17px] leading-8 text-fog">{copy.about.body}</p>
              {profile.strengths.length > 0 ? (
                <ul className="mt-6 flex flex-wrap gap-2.5">
                  {profile.strengths.map((strength) => (
                    <li
                      key={strength}
                      className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5 text-[14px] font-semibold text-ink"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-soft text-sage">
                        <CheckIcon className="h-3 w-3" />
                      </span>
                      {strength}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {has("gallery") && copy.gallery && photos.length > 0 ? (
        <section className={`${SHELL} mt-14 md:mt-24`}>
          <SectionHead
            kicker="Photos"
            heading={copy.gallery.heading}
            intro={copy.gallery.intro}
          />
          <div className="mt-7 grid grid-cols-2 gap-3 md:mt-10 md:gap-5">
            {photos.map((photo, index) => {
              const lastOdd = photos.length % 2 === 1 && index === photos.length - 1;
              const shape = lastOdd
                ? "col-span-2 aspect-[16/9] md:aspect-[21/9]"
                : "aspect-[4/5] md:aspect-[4/3]";
              return (
                <Photo
                  key={`${photo.url}-${index}`}
                  src={photo.url}
                  alt={photo.alt}
                  sizes="50vw"
                  className={`${shape} rounded-[24px] md:rounded-[32px]`}
                />
              );
            })}
          </div>
        </section>
      ) : null}

      {has("hours") && copy.hours && profile.hours.length > 0 ? (
        <section className={`${SHELL} mt-14 md:mt-24`}>
          <div className="rounded-[32px] bg-sage-soft px-6 py-8 md:grid md:grid-cols-[0.85fr_1.15fr] md:gap-12 md:rounded-[40px] md:px-12 md:py-12">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sage">
                Opening hours
              </p>
              <h2 className="mt-2 text-balance text-[2rem] font-extrabold leading-[1.02] tracking-[-0.04em] text-ink md:text-[2.75rem]">
                {copy.hours.heading}
              </h2>
              {copy.hours.intro ? (
                <p className="mt-4 text-[16px] leading-7 text-fog">{copy.hours.intro}</p>
              ) : null}
            </div>
            <dl className="mt-6 self-center overflow-hidden rounded-[24px] bg-paper/75 px-5 md:mt-0">
              {profile.hours.map((entry) => (
                <div
                  key={entry.day}
                  className="flex items-center justify-between gap-4 border-b border-ink/10 py-3.5 last:border-b-0"
                >
                  <dt className="text-[15px] font-bold text-ink">{DAY_LABELS[entry.day]}</dt>
                  <dd className="text-right text-[15px] font-medium text-fog">
                    {formatHours(entry)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ) : null}

      {has("contact") && copy.contact ? (
        <section className={`${SHELL} mt-14 md:mt-24`}>
          <div className="overflow-hidden rounded-[32px] bg-ink px-6 py-8 text-paper md:grid md:grid-cols-[1fr_1fr] md:gap-12 md:rounded-[40px] md:px-12 md:py-12">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/55">
                Contact
              </p>
              <h2 className="mt-2 text-balance text-[2rem] font-extrabold leading-[1.02] tracking-[-0.04em] text-paper md:text-[2.75rem]">
                {copy.contact.heading}
              </h2>
              {copy.contact.intro ? (
                <p className="mt-4 text-[16px] leading-7 text-paper/70">{copy.contact.intro}</p>
              ) : null}
              {action ? (
                <div className="mt-7">
                  <ActionButton action={action} tone="paper" />
                </div>
              ) : null}
            </div>
            {rows.length > 0 ? (
              <ul className="mt-8 space-y-3 md:mt-0 md:self-center">
                {rows.map((row) => (
                  <li key={row.kind}>
                    <a
                      href={row.href}
                      {...(row.external
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className="flex items-center gap-4 rounded-[22px] border border-white/10 bg-white/[0.06] px-4 py-4 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-paper">
                        <ActionIcon kind={row.kind} className="h-5 w-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-paper/55">
                          {row.label}
                        </span>
                        <span className="mt-0.5 block break-words text-[15px] font-semibold leading-6 text-paper">
                          {row.value}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
      ) : null}

      <footer
        className={`${SHELL} pt-12 text-center md:pt-16 ${
          action ? "pb-32 md:pb-14" : "pb-10 md:pb-14"
        }`}
      >
        <p className="text-sm font-bold text-ink">{profile.name}</p>
        {profile.area ? (
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-fog">
            {profile.area}
          </p>
        ) : null}
        <Link
          href="/"
          className="mt-5 inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-fog underline decoration-line underline-offset-4 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay"
        >
          Built with Shyft
          <ArrowIcon className="h-3 w-3" />
        </Link>
      </footer>

      {action ? (
        <nav
          aria-label="Quick contact"
          className="fixed inset-x-0 bottom-0 z-50 bg-linear-to-t from-cream via-cream to-transparent px-4 pt-10 md:hidden"
          style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
        >
          <div className="mx-auto flex max-w-md items-center gap-2">
            <a
              href={action.href}
              {...(action.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-clay px-5 text-[15px] font-bold tracking-[-0.01em] text-white shadow-[0_16px_30px_-14px_rgba(168,67,42,0.75)] transition-colors hover:bg-clay-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
            >
              <span>{action.label}</span>
              <ArrowIcon className="h-4 w-4" />
            </a>
            {quickAction ? (
              <a
                href={quickAction.href}
                {...(quickAction.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                aria-label={quickAction.ariaLabel}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-ink shadow-[0_16px_30px_-16px_rgba(37,33,27,0.45)] transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
              >
                <ActionIcon kind={quickAction.kind} className="h-5 w-5" />
              </a>
            ) : null}
          </div>
        </nav>
      ) : null}
    </div>
  );
}
