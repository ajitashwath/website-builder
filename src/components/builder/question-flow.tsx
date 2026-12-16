"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PhotoStep } from "@/components/builder/photo-step";
import {
  ActionIcon,
  ArrowIcon,
  CheckIcon,
  ChevronLeftIcon,
  CloseIcon,
  PlusIcon,
} from "@/components/icons";
import {
  DAY_ORDER,
  DAY_SHORT_LABELS,
  MAIN_ACTION_OPTIONS,
  MAX_STRENGTHS,
  QUESTIONS,
  TYPE_CONFIGS,
} from "@/lib/questions";
import type { BusinessProfile, Day, MainAction, Photo } from "@/lib/schemas";

const TEXT_INPUT =
  "mt-2 h-14 w-full rounded-[20px] border border-line bg-paper px-4 text-[16px] font-medium text-ink placeholder:text-fog/50 shadow-[0_12px_30px_-24px_rgba(37,33,27,0.35)] focus:border-clay focus:outline-none focus:ring-4 focus:ring-clay/10";
const TIME_INPUT =
  "mt-2 h-14 w-full rounded-[20px] border border-line bg-paper px-3 text-[16px] font-medium text-ink focus:border-clay focus:outline-none focus:ring-4 focus:ring-clay/10";

type QuestionFlowProps = {
  token: string;
  initialProfile: BusinessProfile;
  initialStep: number;
};

function clean(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function normalizeProfile(profile: BusinessProfile): BusinessProfile {
  return {
    ...profile,
    name: profile.name.trim(),
    area: profile.area.trim(),
    phone: clean(profile.phone),
    whatsapp: clean(profile.whatsapp),
    address: clean(profile.address),
    services: profile.services
      .map((service) => ({ name: service.name.trim(), price: clean(service.price) }))
      .filter((service) => service.name.length > 0),
    hours: [...profile.hours].sort(
      (first, second) => DAY_ORDER.indexOf(first.day) - DAY_ORDER.indexOf(second.day),
    ),
    strengths: profile.strengths.map((item) => item.trim()).filter(Boolean),
  };
}

function addService(base: BusinessProfile, rawName: string): BusinessProfile {
  const name = rawName.trim();
  if (!name || base.services.length >= 12) return base;
  if (base.services.some((service) => service.name.toLowerCase() === name.toLowerCase())) {
    return base;
  }
  return { ...base, services: [...base.services, { name }] };
}

export function QuestionFlow({ token, initialProfile, initialStep }: QuestionFlowProps) {
  const router = useRouter();
  const config = TYPE_CONFIGS[initialProfile.type];
  const [profile, setProfileState] = useState(initialProfile);
  const profileRef = useRef(initialProfile);
  const [step, setStep] = useState(initialStep);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customService, setCustomService] = useState("");
  const [openTime, setOpenTime] = useState(initialProfile.hours[0]?.open ?? "09:00");
  const [closeTime, setCloseTime] = useState(initialProfile.hours[0]?.close ?? "17:00");

  const question = QUESTIONS[step];
  const lastStep = step === QUESTIONS.length - 1;
  const blocked = saving || uploading || generating;

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [step]);

  function changeProfile(patch: Partial<BusinessProfile>): BusinessProfile {
    const next = { ...profileRef.current, ...patch };
    profileRef.current = next;
    setProfileState(next);
    return next;
  }

  async function persist(nextProfile: BusinessProfile, nextStep: number) {
    const response = await fetch(`/api/sites/${token}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profile: nextProfile, draft: { step: nextStep } }),
    });
    if (!response.ok) throw new Error("Save failed");
  }

  function commitCustomService(base: BusinessProfile): BusinessProfile {
    const name = customService.trim();
    if (!name) return base;
    setCustomService("");
    const next = addService(base, name);
    return next === base ? base : changeProfile({ services: next.services });
  }

  async function goToStep(nextStep: number, checkName: boolean) {
    if (blocked) return;
    let current = profileRef.current;
    if (question.id === "services") current = commitCustomService(current);
    current = normalizeProfile(current);
    if (checkName && !current.name) {
      setError("Add a business name to continue.");
      return;
    }
    const finishing = nextStep >= QUESTIONS.length;
    let saved = false;
    setSaving(true);
    setError(null);
    try {
      await persist(current, nextStep);
      saved = true;
      if (finishing) {
        setSaving(false);
        setGenerating(true);
        const response = await fetch(`/api/sites/${token}/generate`, { method: "POST" });
        if (!response.ok) throw new Error("Generate failed");
        router.push(`/build/${token}/preview`);
        return;
      }
      setStep(nextStep);
    } catch {
      setError(
        saved && finishing
          ? "We could not build your site. Please try again."
          : "We could not save your answers. Check your connection and try again.",
      );
    } finally {
      setSaving(false);
      setGenerating(false);
    }
  }

  async function handlePhotosChange(nextPhotos: Photo[]) {
    const next = changeProfile({ photos: nextPhotos });
    try {
      await persist(normalizeProfile(next), step);
      setError(null);
    } catch {
      setError("We could not save your photos. Check your connection and try again.");
    }
  }

  function handleAddCustomService() {
    const next = addService(profileRef.current, customService);
    if (next !== profileRef.current) changeProfile({ services: next.services });
    setCustomService("");
  }

  function toggleService(name: string) {
    const current = profileRef.current;
    const exists = current.services.some((service) => service.name === name);
    if (exists) {
      changeProfile({ services: current.services.filter((service) => service.name !== name) });
      return;
    }
    changeProfile({ services: addService(current, name).services });
  }

  function updateServicePrice(name: string, price: string) {
    changeProfile({
      services: profileRef.current.services.map((service) =>
        service.name === name ? { ...service, price: price || undefined } : service,
      ),
    });
  }

  function toggleDay(day: Day) {
    const current = profileRef.current;
    const exists = current.hours.some((entry) => entry.day === day);
    const hours = exists
      ? current.hours.filter((entry) => entry.day !== day)
      : [...current.hours, { day, open: openTime, close: closeTime }].sort(
          (first, second) => DAY_ORDER.indexOf(first.day) - DAY_ORDER.indexOf(second.day),
        );
    changeProfile({ hours });
  }

  function updateTime(which: "open" | "close", value: string) {
    if (!value) return;
    if (which === "open") setOpenTime(value);
    else setCloseTime(value);
    const nextOpen = which === "open" ? value : openTime;
    const nextClose = which === "close" ? value : closeTime;
    changeProfile({
      hours: profileRef.current.hours.map((entry) => ({
        ...entry,
        open: nextOpen,
        close: nextClose,
      })),
    });
  }

  function toggleStrength(strength: string) {
    const current = profileRef.current;
    if (current.strengths.includes(strength)) {
      changeProfile({ strengths: current.strengths.filter((item) => item !== strength) });
      return;
    }
    if (current.strengths.length >= MAX_STRENGTHS) return;
    changeProfile({ strengths: [...current.strengths, strength] });
  }

  function selectMainAction(action: MainAction) {
    changeProfile({ mainAction: action });
  }

  return (
    <div className="min-h-screen bg-cream font-sans text-ink">
      <header className="sticky top-0 z-30 bg-cream/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-xl items-center justify-between px-5">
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
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fog">
            Step {step + 1} of {QUESTIONS.length}
          </span>
        </div>
        <div className="h-1 w-full bg-sand" aria-hidden="true">
          <div
            className="h-full rounded-r-full bg-clay transition-[width] duration-300"
            style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
          />
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl px-5 pb-52 pt-8 md:pt-12">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-clay">
          {question.kicker}
        </p>
        <h1 className="mt-3 text-balance text-[2rem] font-extrabold leading-[1.05] tracking-[-0.045em] text-ink md:text-[2.5rem]">
          {question.title}
        </h1>
        <p className="mt-3 text-[15px] leading-6 text-fog md:text-[16px] md:leading-7">
          {question.helper}
        </p>

        <form
          className="mt-7"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void goToStep(step + 1, true);
          }}
        >
          {question.id === "name" ? (
            <div>
              <label htmlFor="business-name" className="sr-only">
                Business name
              </label>
              <input
                id="business-name"
                name="name"
                type="text"
                value={profile.name}
                onChange={(event) => changeProfile({ name: event.target.value })}
                maxLength={80}
                placeholder={config.namePlaceholder}
                autoComplete="organization"
                enterKeyHint="next"
                className="h-16 w-full rounded-[22px] border border-line bg-paper px-5 text-[18px] font-semibold text-ink placeholder:text-fog/45 shadow-[0_18px_40px_-32px_rgba(37,33,27,0.45)] focus:border-clay focus:outline-none focus:ring-4 focus:ring-clay/10"
              />
              <p className="mt-3 text-[13px] leading-5 text-fog">
                You can change this later.
              </p>
            </div>
          ) : null}

          {question.id === "area" ? (
            <div className="space-y-5">
              <label className="block">
                <span className="text-[14px] font-bold text-ink">
                  Area or neighborhood <span className="font-medium text-fog">(optional)</span>
                </span>
                <input
                  type="text"
                  value={profile.area}
                  onChange={(event) => changeProfile({ area: event.target.value })}
                  maxLength={80}
                  placeholder={config.areaPlaceholder}
                  autoComplete="address-level2"
                  enterKeyHint="next"
                  className={TEXT_INPUT}
                />
              </label>
              <label className="block">
                <span className="text-[14px] font-bold text-ink">
                  Street address <span className="font-medium text-fog">(optional)</span>
                </span>
                <input
                  type="text"
                  value={profile.address ?? ""}
                  onChange={(event) => changeProfile({ address: event.target.value || undefined })}
                  maxLength={160}
                  placeholder="14 Juniper Lane"
                  autoComplete="street-address"
                  className={TEXT_INPUT}
                />
                <span className="mt-2 block text-[13px] leading-5 text-fog">
                  Add this if people visit you. It is used for directions.
                </span>
              </label>
            </div>
          ) : null}

          {question.id === "services" ? (
            <div>
              <div className="flex flex-wrap gap-2.5">
                {config.services.map((name) => {
                  const selected = profile.services.some((service) => service.name === name);
                  return (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleService(name)}
                      className={`inline-flex min-h-[48px] items-center gap-2 rounded-full border px-4 py-2 text-[14px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay ${
                        selected
                          ? "border-ink bg-ink text-paper"
                          : "border-line bg-paper text-ink hover:border-ink/30"
                      }`}
                    >
                      {selected ? <CheckIcon className="h-3.5 w-3.5" /> : null}
                      {name}
                    </button>
                  );
                })}
              </div>

              {profile.services.length < 12 ? (
                <div className="mt-4 flex gap-2">
                  <label htmlFor="custom-service" className="sr-only">
                    Add your own service
                  </label>
                  <input
                    id="custom-service"
                    type="text"
                    value={customService}
                    onChange={(event) => setCustomService(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        handleAddCustomService();
                      }
                    }}
                    maxLength={80}
                    placeholder="Add your own service"
                    className="h-12 min-w-0 flex-1 rounded-full border border-line bg-paper px-4 text-[15px] font-medium text-ink placeholder:text-fog/50 focus:border-clay focus:outline-none focus:ring-4 focus:ring-clay/10"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomService}
                    disabled={!customService.trim()}
                    className="flex h-12 shrink-0 items-center gap-1.5 rounded-full border border-ink bg-paper px-4 text-[14px] font-bold text-ink transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <PlusIcon className="h-4 w-4" />
                    Add
                  </button>
                </div>
              ) : null}

              {profile.services.length > 0 ? (
                <div className="mt-6">
                  <p className="text-[13px] font-bold text-ink">
                    Your services{" "}
                    <span className="font-medium text-fog">({profile.services.length})</span>
                  </p>
                  <p className="mt-1 text-[13px] leading-5 text-fog">
                    Add a starting price if you want to show one.
                  </p>
                  <ul className="mt-3 space-y-2">
                    {profile.services.map((service) => (
                      <li
                        key={service.name}
                        className="flex items-center gap-2 rounded-[18px] border border-line bg-paper px-3 py-2.5"
                      >
                        <span className="min-w-0 flex-1 break-words text-[14px] font-bold leading-5 text-ink">
                          {service.name}
                        </span>
                        <input
                          type="text"
                          value={service.price ?? ""}
                          onChange={(event) => updateServicePrice(service.name, event.target.value)}
                          maxLength={40}
                          placeholder="Price (optional)"
                          aria-label={`Price for ${service.name}`}
                          className="h-11 w-[116px] shrink-0 rounded-[14px] border border-line bg-cream px-3 text-[14px] font-medium text-ink placeholder:text-fog/45 focus:border-clay focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => toggleService(service.name)}
                          aria-label={`Remove ${service.name}`}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-fog transition-colors hover:bg-sand hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
                        >
                          <CloseIcon className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="mt-5 text-[13px] leading-5 text-fog">
                  Nothing picked yet. That is fine, you can skip this question.
                </p>
              )}
            </div>
          ) : null}

          {question.id === "hours" ? (
            <div>
              <div className="grid grid-cols-4 gap-2">
                {DAY_ORDER.map((day) => {
                  const selected = profile.hours.some((entry) => entry.day === day);
                  return (
                    <button
                      key={day}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleDay(day)}
                      className={`h-12 rounded-2xl border text-[14px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay ${
                        selected
                          ? "border-ink bg-ink text-paper"
                          : "border-line bg-paper text-ink hover:border-ink/30"
                      }`}
                    >
                      {DAY_SHORT_LABELS[day]}
                    </button>
                  );
                })}
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-[13px] font-bold text-ink">Opens at</span>
                  <input
                    type="time"
                    value={openTime}
                    onChange={(event) => updateTime("open", event.target.value)}
                    className={TIME_INPUT}
                  />
                </label>
                <label className="block">
                  <span className="text-[13px] font-bold text-ink">Closes at</span>
                  <input
                    type="time"
                    value={closeTime}
                    onChange={(event) => updateTime("close", event.target.value)}
                    className={TIME_INPUT}
                  />
                </label>
              </div>
              <p className="mt-3 text-[13px] leading-5 text-fog">
                {profile.hours.length > 0
                  ? "Same times for each day you pick. You can change this later."
                  : "No days picked yet. That is fine if you work by appointment."}
              </p>
            </div>
          ) : null}

          {question.id === "contact" ? (
            <div className="space-y-5">
              <label className="block">
                <span className="text-[14px] font-bold text-ink">
                  Phone number <span className="font-medium text-fog">(optional)</span>
                </span>
                <input
                  type="tel"
                  inputMode="tel"
                  value={profile.phone ?? ""}
                  onChange={(event) => changeProfile({ phone: event.target.value || undefined })}
                  maxLength={40}
                  placeholder="+1 503 555 0142"
                  autoComplete="tel"
                  enterKeyHint="next"
                  className={TEXT_INPUT}
                />
              </label>
              <label className="block">
                <span className="text-[14px] font-bold text-ink">
                  WhatsApp number <span className="font-medium text-fog">(optional)</span>
                </span>
                <input
                  type="tel"
                  inputMode="tel"
                  value={profile.whatsapp ?? ""}
                  onChange={(event) => changeProfile({ whatsapp: event.target.value || undefined })}
                  maxLength={40}
                  placeholder="+1 503 555 0142"
                  autoComplete="tel"
                  enterKeyHint="next"
                  className={TEXT_INPUT}
                />
                <span className="mt-2 block text-[13px] leading-5 text-fog">
                  Include the country code, for example +1 or +44.
                </span>
              </label>
              <p className="text-[13px] leading-5 text-fog">
                Add one or both. Leave both empty to skip.
              </p>
            </div>
          ) : null}

          {question.id === "photos" ? (
            <PhotoStep
              token={token}
              photos={profile.photos}
              onChange={handlePhotosChange}
              onUploadingChange={setUploading}
            />
          ) : null}

          {question.id === "strengths" ? (
            <div>
              <div className="grid gap-2.5">
                {config.strengths.map((strength) => {
                  const selected = profile.strengths.includes(strength);
                  const full = profile.strengths.length >= MAX_STRENGTHS && !selected;
                  return (
                    <button
                      key={strength}
                      type="button"
                      aria-pressed={selected}
                      disabled={full}
                      onClick={() => toggleStrength(strength)}
                      className={`flex min-h-[52px] items-center justify-between gap-3 rounded-[18px] border px-4 py-3 text-left text-[15px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay disabled:cursor-not-allowed disabled:opacity-40 ${
                        selected
                          ? "border-ink bg-ink text-paper"
                          : "border-line bg-paper text-ink hover:border-ink/30"
                      }`}
                    >
                      <span>{strength}</span>
                      {selected ? <CheckIcon className="h-4 w-4 shrink-0" /> : null}
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-[13px] font-medium text-fog">
                {profile.strengths.length} of {MAX_STRENGTHS} picked
              </p>
            </div>
          ) : null}

          {question.id === "mainAction" ? (
            <div>
              <div className="grid gap-3">
                {MAIN_ACTION_OPTIONS.map((option) => {
                  const selected = profile.mainAction === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => selectMainAction(option.value)}
                      className={`flex items-center gap-4 rounded-[22px] border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay ${
                        selected
                          ? "border-ink bg-ink text-paper"
                          : "border-line bg-paper text-ink hover:border-ink/30"
                      }`}
                    >
                      <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                          selected ? "bg-white/10 text-paper" : "bg-sand text-clay"
                        }`}
                      >
                        <ActionIcon kind={option.value} className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[16px] font-extrabold tracking-[-0.02em]">
                          {option.label}
                        </span>
                        <span
                          className={`mt-0.5 block text-[13px] leading-5 ${
                            selected ? "text-paper/70" : "text-fog"
                          }`}
                        >
                          {option.description}
                        </span>
                      </span>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                          selected ? "border-paper bg-paper text-ink" : "border-line text-transparent"
                        }`}
                      >
                        <CheckIcon className="h-3 w-3" />
                      </span>
                    </button>
                  );
                })}
              </div>
              {profile.mainAction === "visit" && !(profile.address ?? "").trim() ? (
                <p className="mt-3 rounded-[18px] bg-sand px-4 py-3 text-[13px] leading-5 text-fog">
                  No street address yet. Until you add one, the button will ask people to call or
                  message you for the address.
                </p>
              ) : null}
              <p className="mt-4 text-[13px] leading-5 text-fog">
                Next, we will write your site copy and show you a preview. You can change your
                answers after.
              </p>
            </div>
          ) : null}
        </form>
      </main>

      <footer className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-cream/95 backdrop-blur">
        <div
          className="mx-auto w-full max-w-xl px-5 pt-3"
          style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
        >
          {error ? (
            <p
              role="alert"
              className="mb-3 rounded-[18px] bg-[#f7dfd8] px-4 py-3 text-[13px] font-medium leading-5 text-[#7a2c19]"
            >
              {error}
            </p>
          ) : null}
          {question.skippable ? (
            <button
              type="button"
              onClick={() => void goToStep(step + 1, false)}
              disabled={blocked}
              className="flex h-11 w-full items-center justify-center rounded-full text-[13px] font-semibold text-fog underline decoration-line underline-offset-4 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay disabled:opacity-40"
            >
              Skip this question
            </button>
          ) : null}
          <div className="mt-1 flex items-center gap-3">
            <button
              type="button"
              onClick={() => void goToStep(step - 1, false)}
              disabled={step === 0 || blocked}
              className="flex h-14 w-[96px] shrink-0 items-center justify-center gap-1 rounded-full border border-line bg-paper text-[15px] font-bold text-ink transition-colors hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeftIcon className="h-4 w-4" />
              Back
            </button>
            <button
              type="button"
              onClick={() => void goToStep(step + 1, true)}
              disabled={blocked || (question.id === "name" && profile.name.trim().length === 0)}
              className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-clay px-5 text-[15px] font-bold text-white shadow-[0_16px_30px_-16px_rgba(168,67,42,0.8)] transition-colors hover:bg-clay-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>
                {saving
                  ? "Saving..."
                  : uploading
                    ? "Adding photos..."
                    : generating
                      ? "Building your site..."
                      : lastStep
                        ? "Build my site"
                        : "Next"}
              </span>
              {!saving && !uploading && !generating ? <ArrowIcon className="h-4 w-4" /> : null}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
