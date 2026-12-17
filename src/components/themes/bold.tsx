import { ActionIcon, CheckIcon, ClockIcon, MegaphoneIcon } from "@/components/icons";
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
} from "@/lib/site";
import {
  ActionLink,
  BuiltWithShyft,
  CopyText,
  MobileActionBar,
  SitePhoto,
} from "./theme-parts";

const SHELL = "mx-auto w-full max-w-[1120px] px-5 md:px-10";

export function BoldSite({ site, editable = false }: { site: Site; editable?: boolean }) {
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
      <header className="bg-ink text-paper">
        <div className={`${SHELL} flex items-center justify-between gap-4 py-4 md:py-5`}>
          <p className="max-w-[65%] font-display text-[22px] uppercase leading-none tracking-[0.01em] text-paper md:text-[28px]">
            {profile.name}
          </p>
          {profile.area ? (
            <p className="shrink-0 text-right text-[10px] font-bold uppercase leading-4 tracking-[0.18em] text-paper/65 md:text-[11px]">
              {profile.area}
            </p>
          ) : null}
        </div>
      </header>

      {banner ? (
        <div className="bg-clay text-white">
          <div className={`${SHELL} flex items-start gap-3 py-3.5 text-[14px] font-bold leading-5`}>
            {banner.kind === "closed" ? (
              <ClockIcon className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <MegaphoneIcon className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <CopyText
              editable={editable}
              as="span"
              target={{ section: "banner", field: "text" }}
              value={banner.text}
            />
          </div>
        </div>
      ) : null}

      {has("hero") ? (
        <section className="bg-ink text-paper">
          <div className={`${SHELL} pb-12 pt-10 md:pb-20 md:pt-16`}>
            <div
              className={
                heroPhoto ? "md:grid md:grid-cols-12 md:items-end md:gap-8" : "md:max-w-5xl"
              }
            >
              <div className={heroPhoto ? "md:col-span-7" : ""}>
                <p className="inline-flex items-center rounded-full bg-clay px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white md:text-[11px]">
                  <CopyText
                    editable={editable}
                    as="span"
                    target={{ section: "hero", field: "eyebrow" }}
                    value={copy.hero.eyebrow}
                  />
                </p>
                <CopyText
                  editable={editable}
                  as="h1"
                  target={{ section: "hero", field: "headline" }}
                  value={copy.hero.headline}
                  className="mt-5 font-display text-[clamp(2.9rem,12vw,5.8rem)] uppercase leading-[0.88] tracking-[-0.01em] text-paper"
                />
                <CopyText
                  editable={editable}
                  as="p"
                  target={{ section: "hero", field: "body" }}
                  value={copy.hero.body}
                  className="mt-5 max-w-[34rem] text-[17px] font-medium leading-7 text-paper/75 md:mt-6 md:text-[18px] md:leading-8"
                />
                {action ? (
                  <div className="mt-8 hidden md:block">
                    <ActionLink
                      action={action}
                      className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-clay px-7 text-[15px] font-extrabold uppercase tracking-[0.06em] text-white transition-colors hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
                    />
                  </div>
                ) : null}
              </div>
              {heroPhoto ? (
                <div className="mt-8 md:col-span-5 md:mt-0">
                  <SitePhoto
                    src={heroPhoto.url}
                    alt={heroPhoto.alt}
                    sizes="(min-width: 768px) 40vw, 100vw"
                    eager
                    className="aspect-[4/5] rounded-[28px] md:rounded-[36px]"
                  />
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {has("services") && copy.services ? (
        <section className="bg-sand">
          <div className={`${SHELL} py-12 md:py-20`}>
            <div className="md:grid md:grid-cols-[1.1fr_0.9fr] md:items-end md:gap-10">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-clay">
                  Services
                </p>
                <CopyText
                  editable={editable}
                  as="h2"
                  target={{ section: "services", field: "heading" }}
                  value={copy.services.heading}
                  className="mt-2 font-display text-[2.4rem] uppercase leading-[0.95] text-ink md:text-[3.5rem]"
                />
              </div>
              {copy.services.intro ? (
                <CopyText
                  editable={editable}
                  as="p"
                  target={{ section: "services", field: "intro" }}
                  value={copy.services.intro}
                  className="mt-3 max-w-xl text-[16px] font-medium leading-7 text-fog md:mt-0 md:text-[17px]"
                />
              ) : null}
            </div>
            <ul className="mt-8 grid gap-3 md:mt-10 md:grid-cols-2 md:gap-4">
              {profile.services.map((service, index) => (
                <li
                  key={`${service.name}-${index}`}
                  className="flex items-center justify-between gap-4 rounded-[22px] bg-paper px-5 py-5 shadow-[0_18px_40px_-36px_rgba(37,33,27,0.55)]"
                >
                  <span className="text-[17px] font-extrabold leading-6 text-ink">
                    {service.name}
                  </span>
                  {service.price ? (
                    <span className="shrink-0 rounded-full bg-ink px-3 py-1 text-[13px] font-bold leading-5 text-paper">
                      {service.price}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {has("offer") && copy.offer && profile.offer ? (
        <section className="bg-clay text-white">
          <div className={`${SHELL} py-12 md:py-16`}>
            <div className="md:grid md:grid-cols-2 md:items-center md:gap-10">
              <div>
                <CopyText
                  editable={editable}
                  as="p"
                  target={{ section: "offer", field: "heading" }}
                  value={copy.offer.heading}
                  className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-white/75"
                />
                <h2 className="mt-3 font-display text-[2.6rem] uppercase leading-[0.92] md:text-[4rem]">
                  {profile.offer.title}
                </h2>
              </div>
              <div className="mt-4 md:mt-0">
                {copy.offer.intro ? (
                  <CopyText
                    editable={editable}
                    as="p"
                    target={{ section: "offer", field: "intro" }}
                    value={copy.offer.intro}
                    className="text-[17px] font-bold leading-7"
                  />
                ) : null}
                <p className="mt-2 text-[16px] leading-7 text-white/85">{profile.offer.body}</p>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {has("about") && copy.about ? (
        <section className="bg-cream">
          <div className={`${SHELL} py-12 md:py-20`}>
            <div className="md:grid md:grid-cols-[0.9fr_1.1fr] md:gap-12">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-clay">
                  About
                </p>
                <CopyText
                  editable={editable}
                  as="h2"
                  target={{ section: "about", field: "heading" }}
                  value={copy.about.heading}
                  className="mt-2 font-display text-[2.4rem] uppercase leading-[0.95] text-ink md:text-[3.5rem]"
                />
              </div>
              <div className="mt-4 md:mt-0">
                <CopyText
                  editable={editable}
                  as="p"
                  target={{ section: "about", field: "body" }}
                  value={copy.about.body}
                  className="text-[17px] font-medium leading-8 text-fog"
                />
                {profile.strengths.length > 0 ? (
                  <ul className="mt-6 flex flex-wrap gap-2.5">
                    {profile.strengths.map((strength) => (
                      <li
                        key={strength}
                        className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[14px] font-bold text-paper"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-clay text-white">
                          <CheckIcon className="h-3 w-3" />
                        </span>
                        {strength}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {has("gallery") && copy.gallery && photos.length > 0 ? (
        <section className="bg-ink text-paper">
          <div className={`${SHELL} py-12 md:py-20`}>
            <div className="md:grid md:grid-cols-[1.1fr_0.9fr] md:items-end md:gap-10">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#f0a58f]">
                  Photos
                </p>
                <CopyText
                  editable={editable}
                  as="h2"
                  target={{ section: "gallery", field: "heading" }}
                  value={copy.gallery.heading}
                  className="mt-2 font-display text-[2.4rem] uppercase leading-[0.95] text-paper md:text-[3.5rem]"
                />
              </div>
              {copy.gallery.intro ? (
                <CopyText
                  editable={editable}
                  as="p"
                  target={{ section: "gallery", field: "intro" }}
                  value={copy.gallery.intro}
                  className="mt-3 max-w-xl text-[16px] font-medium leading-7 text-paper/70 md:mt-0 md:text-[17px]"
                />
              ) : null}
            </div>
            <div
              className={`mt-8 grid grid-cols-2 gap-3 md:mt-10 md:gap-4 ${
                photos.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
              }`}
            >
              {photos.map((photo, index) => (
                <SitePhoto
                  key={`${photo.url}-${index}`}
                  src={photo.url}
                  alt={photo.alt}
                  sizes="(min-width: 768px) 30vw, 50vw"
                  className="aspect-[4/5] rounded-[20px] md:rounded-[28px]"
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {has("hours") && copy.hours && profile.hours.length > 0 ? (
        <section className="bg-sand">
          <div className={`${SHELL} py-12 md:py-20`}>
            <div className="md:grid md:grid-cols-[0.9fr_1.1fr] md:gap-12">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-clay">
                  Opening hours
                </p>
                <CopyText
                  editable={editable}
                  as="h2"
                  target={{ section: "hours", field: "heading" }}
                  value={copy.hours.heading}
                  className="mt-2 font-display text-[2.4rem] uppercase leading-[0.95] text-ink md:text-[3.5rem]"
                />
                {copy.hours.intro ? (
                  <CopyText
                    editable={editable}
                    as="p"
                    target={{ section: "hours", field: "intro" }}
                    value={copy.hours.intro}
                    className="mt-4 max-w-xl text-[16px] font-medium leading-7 text-fog"
                  />
                ) : null}
              </div>
              <dl className="mt-6 self-center divide-y divide-ink/10 rounded-[28px] bg-paper px-5 md:mt-0 md:px-7">
                {profile.hours.map((entry) => (
                  <div key={entry.day} className="flex items-center justify-between gap-4 py-4">
                    <dt className="text-[16px] font-extrabold text-ink">
                      {DAY_LABELS[entry.day]}
                    </dt>
                    <dd className="text-right text-[15px] font-semibold text-fog">
                      {formatHours(entry)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      ) : null}

      {has("contact") && copy.contact ? (
        <section className="bg-clay text-white">
          <div className={`${SHELL} py-12 md:py-20`}>
            <div className="md:grid md:grid-cols-2 md:gap-12">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-white/70">
                  Contact
                </p>
                <CopyText
                  editable={editable}
                  as="h2"
                  target={{ section: "contact", field: "heading" }}
                  value={copy.contact.heading}
                  className="mt-2 font-display text-[2.4rem] uppercase leading-[0.95] text-white md:text-[3.5rem]"
                />
                {copy.contact.intro ? (
                  <CopyText
                    editable={editable}
                    as="p"
                    target={{ section: "contact", field: "intro" }}
                    value={copy.contact.intro}
                    className="mt-4 max-w-xl text-[16px] font-medium leading-7 text-white/80"
                  />
                ) : null}
                {action ? (
                  <div className="mt-7 hidden md:block">
                    <ActionLink
                      action={action}
                      className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-paper px-7 text-[15px] font-extrabold uppercase tracking-[0.06em] text-ink transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
                    />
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
                        className="flex items-center gap-4 rounded-[22px] border border-white/15 bg-white/10 px-4 py-4 transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white">
                          <ActionIcon kind={row.kind} className="h-5 w-5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">
                            {row.label}
                          </span>
                          <span className="mt-0.5 block break-words text-[15px] font-bold leading-6 text-white">
                            {row.value}
                          </span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      <footer className="bg-ink text-paper">
        <div
          className={`${SHELL} flex flex-col gap-4 pt-8 md:flex-row md:items-center md:justify-between ${
            action ? "pb-32 md:pb-10" : "pb-10"
          }`}
        >
          <div>
            <p className="font-display text-[20px] uppercase leading-none tracking-[0.01em] text-paper">
              {profile.name}
            </p>
            {profile.area ? (
              <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-paper/60">
                {profile.area}
              </p>
            ) : null}
          </div>
          <BuiltWithShyft className="inline-flex items-center gap-1.5 self-start rounded-full text-xs font-semibold text-paper/70 underline decoration-paper/30 underline-offset-4 transition-colors hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper md:self-auto" />
        </div>
      </footer>

      <MobileActionBar
        action={action}
        quickAction={quickAction}
        className="bg-linear-to-t from-ink via-ink to-transparent"
        buttonClassName="bg-clay text-white shadow-[0_16px_30px_-14px_rgba(168,67,42,0.75)] transition-colors hover:bg-paper hover:text-ink focus-visible:outline-paper"
        quickClassName="border border-white/20 bg-ink text-paper transition-colors hover:bg-white/10 focus-visible:outline-paper"
      />
    </div>
  );
}
