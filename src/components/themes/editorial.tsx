import type { ReactNode } from "react";
import { ActionIcon, CheckIcon, ClockIcon, MegaphoneIcon } from "@/components/icons";
import type { CopyTarget } from "@/lib/copy";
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

function EditorialSection({
  index,
  kicker,
  heading,
  intro,
  editable,
  headingTarget,
  introTarget,
  children,
}: {
  index: string;
  kicker: string;
  heading: string;
  intro?: string;
  editable: boolean;
  headingTarget: CopyTarget;
  introTarget: CopyTarget;
  children: ReactNode;
}) {
  return (
    <section className={`${SHELL} mt-12 border-t border-ink/15 pt-8 md:mt-20 md:pt-12`}>
      <div className="md:grid md:grid-cols-12 md:gap-8">
        <div className="md:col-span-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-clay">
            {index} / {kicker}
          </p>
          <CopyText
            editable={editable}
            as="h2"
            target={headingTarget}
            value={heading}
            className="mt-3 font-serif text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink md:text-[2.5rem]"
          />
        </div>
        <div className="mt-4 md:col-span-8 md:mt-0">
          {intro ? (
            <CopyText
              editable={editable}
              as="p"
              target={introTarget}
              value={intro}
              className="max-w-2xl text-[16px] leading-7 text-fog md:text-[17px]"
            />
          ) : null}
          <div className={intro ? "mt-6 md:mt-8" : ""}>{children}</div>
        </div>
      </div>
    </section>
  );
}

export function EditorialSite({ site, editable = false }: { site: Site; editable?: boolean }) {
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
  const sectionOrder: SectionId[] = ["services", "offer", "about", "gallery", "hours", "contact"];
  const sectionNumber = (id: SectionId) =>
    String(sectionOrder.filter((section) => has(section)).indexOf(id) + 1).padStart(2, "0");

  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <header className="border-b border-ink/15">
        <div className={`${SHELL} flex items-end justify-between gap-4 py-5 md:py-7`}>
          <p className="max-w-[65%] font-serif text-[22px] font-semibold leading-none tracking-[-0.02em] text-ink md:text-[28px]">
            {profile.name}
          </p>
          {profile.area ? (
            <p className="shrink-0 pb-0.5 text-right text-[10px] font-semibold uppercase leading-4 tracking-[0.18em] text-fog md:text-[11px]">
              {profile.area}
            </p>
          ) : null}
        </div>
      </header>

      {banner ? (
        <div className="border-b border-ink/15 bg-sand/60">
          <div className={`${SHELL} flex items-start gap-3 py-3 text-[13px] font-medium leading-5 text-ink`}>
            {banner.kind === "closed" ? (
              <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
            ) : (
              <MegaphoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-clay" />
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
        <section className={`${SHELL} pb-10 pt-10 md:pb-16 md:pt-16`}>
          <div
            className={
              heroPhoto ? "md:grid md:grid-cols-12 md:items-end md:gap-8" : "md:max-w-4xl"
            }
          >
            <div className={heroPhoto ? "md:col-span-7" : ""}>
              <p className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-clay md:text-[11px]">
                <span className="h-px w-8 bg-clay" aria-hidden="true" />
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
                className="mt-5 font-serif text-[clamp(2.5rem,8vw,4.75rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-ink"
              />
              <CopyText
                editable={editable}
                as="p"
                target={{ section: "hero", field: "body" }}
                value={copy.hero.body}
                className="mt-5 max-w-[36rem] text-[17px] leading-8 text-fog md:mt-6 md:text-[18px]"
              />
              {action ? (
                <div className="mt-7 hidden md:block">
                  <ActionLink
                    action={action}
                    className="inline-flex h-12 items-center gap-2 border-b border-ink text-[13px] font-bold uppercase tracking-[0.14em] text-ink transition-colors hover:border-clay hover:text-clay focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay"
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
                  className="aspect-[4/5] rounded-[4px] md:aspect-[3/4]"
                />
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {has("services") && copy.services ? (
        <EditorialSection
          index={sectionNumber("services")}
          kicker="Services"
          heading={copy.services.heading}
          intro={copy.services.intro}
          editable={editable}
          headingTarget={{ section: "services", field: "heading" }}
          introTarget={{ section: "services", field: "intro" }}
        >
          <ul className="grid gap-x-8 md:grid-cols-2">
            {profile.services.map((service, index) => (
              <li
                key={`${service.name}-${index}`}
                className="flex items-baseline justify-between gap-4 border-b border-ink/10 py-3.5"
              >
                <span className="text-[16px] font-semibold leading-6 text-ink">{service.name}</span>
                {service.price ? (
                  <span className="shrink-0 text-[14px] font-medium text-fog">{service.price}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </EditorialSection>
      ) : null}

      {has("offer") && copy.offer && profile.offer ? (
        <EditorialSection
          index={sectionNumber("offer")}
          kicker="Offer"
          heading={copy.offer.heading}
          intro={copy.offer.intro}
          editable={editable}
          headingTarget={{ section: "offer", field: "heading" }}
          introTarget={{ section: "offer", field: "intro" }}
        >
          <div className="border border-ink/15 bg-sand/40 p-5 md:p-7">
            <h3 className="font-serif text-[1.75rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink md:text-[2.25rem]">
              {profile.offer.title}
            </h3>
            <p className="mt-3 text-[16px] leading-7 text-fog">{profile.offer.body}</p>
          </div>
        </EditorialSection>
      ) : null}

      {has("about") && copy.about ? (
        <section className={`${SHELL} mt-12 border-t border-ink/15 pt-8 md:mt-20 md:pt-12`}>
          <div className="md:grid md:grid-cols-12 md:gap-8">
            <div className="md:col-span-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-clay">
                {sectionNumber("about")} / About
              </p>
              <CopyText
                editable={editable}
                as="h2"
                target={{ section: "about", field: "heading" }}
                value={copy.about.heading}
                className="mt-3 font-serif text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink md:text-[2.5rem]"
              />
            </div>
            <div className="mt-4 md:col-span-8 md:mt-0">
              <CopyText
                editable={editable}
                as="p"
                target={{ section: "about", field: "body" }}
                value={copy.about.body}
                className="max-w-2xl text-[17px] leading-8 text-fog"
              />
              {profile.strengths.length > 0 ? (
                <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {profile.strengths.map((strength) => (
                    <li
                      key={strength}
                      className="flex items-start gap-2.5 border-b border-ink/10 pb-2.5 text-[15px] font-semibold text-ink"
                    >
                      <CheckIcon className="mt-1 h-3.5 w-3.5 shrink-0 text-clay" />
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
        <EditorialSection
          index={sectionNumber("gallery")}
          kicker="Photos"
          heading={copy.gallery.heading}
          intro={copy.gallery.intro}
          editable={editable}
          headingTarget={{ section: "gallery", field: "heading" }}
          introTarget={{ section: "gallery", field: "intro" }}
        >
          <div
            className={`grid grid-cols-2 gap-3 md:gap-4 ${
              photos.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
            }`}
          >
            {photos.map((photo, index) => (
              <SitePhoto
                key={`${photo.url}-${index}`}
                src={photo.url}
                alt={photo.alt}
                sizes="(min-width: 768px) 30vw, 50vw"
                className="aspect-[4/5] rounded-[4px]"
              />
            ))}
          </div>
        </EditorialSection>
      ) : null}

      {has("hours") && copy.hours && profile.hours.length > 0 ? (
        <EditorialSection
          index={sectionNumber("hours")}
          kicker="Opening hours"
          heading={copy.hours.heading}
          intro={copy.hours.intro}
          editable={editable}
          headingTarget={{ section: "hours", field: "heading" }}
          introTarget={{ section: "hours", field: "intro" }}
        >
          <dl className="border-y border-ink/10">
            {profile.hours.map((entry) => (
              <div
                key={entry.day}
                className="flex items-center justify-between gap-4 border-b border-ink/10 py-3.5 last:border-b-0"
              >
                <dt className="font-serif text-[17px] font-semibold text-ink">
                  {DAY_LABELS[entry.day]}
                </dt>
                <dd className="text-right text-[15px] font-medium text-fog">
                  {formatHours(entry)}
                </dd>
              </div>
            ))}
          </dl>
        </EditorialSection>
      ) : null}

      {has("contact") && copy.contact ? (
        <EditorialSection
          index={sectionNumber("contact")}
          kicker="Contact"
          heading={copy.contact.heading}
          intro={copy.contact.intro}
          editable={editable}
          headingTarget={{ section: "contact", field: "heading" }}
          introTarget={{ section: "contact", field: "intro" }}
        >
          {action ? (
            <div className="hidden md:block">
              <ActionLink
                action={action}
                className="inline-flex h-12 items-center gap-2 border-b border-ink text-[13px] font-bold uppercase tracking-[0.14em] text-ink transition-colors hover:border-clay hover:text-clay focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay"
              />
            </div>
          ) : null}
          {rows.length > 0 ? (
            <ul className={`border-t border-ink/10 ${action ? "mt-6" : ""}`}>
              {rows.map((row) => (
                <li key={row.kind}>
                  <a
                    href={row.href}
                    {...(row.external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="flex items-start justify-between gap-4 border-b border-ink/10 py-4 transition-colors hover:text-clay focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
                  >
                    <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-fog">
                      <ActionIcon kind={row.kind} className="h-4 w-4 text-clay" />
                      {row.label}
                    </span>
                    <span className="max-w-[65%] break-words text-right text-[15px] font-semibold leading-6 text-ink">
                      {row.value}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </EditorialSection>
      ) : null}

      <footer className={`${SHELL} mt-16 border-t border-ink/15 md:mt-24`}>
        <div
          className={`flex flex-col gap-4 pt-8 md:flex-row md:items-center md:justify-between ${
            action ? "pb-32 md:pb-10" : "pb-10"
          }`}
        >
          <div>
            <p className="font-serif text-[20px] font-semibold leading-none tracking-[-0.02em] text-ink">
              {profile.name}
            </p>
            {profile.area ? (
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-fog">
                {profile.area}
              </p>
            ) : null}
          </div>
          <BuiltWithShyft className="inline-flex items-center gap-1.5 self-start rounded-full text-xs font-semibold text-fog underline decoration-line underline-offset-4 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-clay md:self-auto" />
        </div>
      </footer>

      <MobileActionBar
        action={action}
        quickAction={quickAction}
        className="bg-linear-to-t from-paper via-paper to-transparent"
        buttonClassName="bg-ink text-paper shadow-[0_16px_30px_-16px_rgba(37,33,27,0.65)] transition-colors hover:bg-clay focus-visible:outline-ink"
        quickClassName="border border-ink/20 bg-paper text-ink transition-colors hover:bg-sand focus-visible:outline-ink"
      />
    </div>
  );
}
