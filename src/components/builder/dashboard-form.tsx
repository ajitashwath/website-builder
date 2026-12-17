"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { daySchema, type Day, type Site } from "@/lib/schemas";
import { DAY_LABELS, getActiveBanner } from "@/lib/site";

const inputClass = "mt-1 block w-full min-w-0 rounded-md border border-hairline bg-canvas-cream px-3 py-2 text-base text-editorial-ink";
type Field = "banner" | "prices" | "hours" | "offer";

export function DashboardForm({ site }: { site: Site }) {
  const { profile } = site;
  const activeBanner = getActiveBanner(site.spec.banner);
  const [kind, setKind] = useState(activeBanner?.kind ?? "none");
  const [openDays, setOpenDays] = useState<Day[]>(profile.hours.map((entry) => entry.day));
  const [version, setVersion] = useState(site.updatedAt);
  const [busy, setBusy] = useState<Field | null>(null);
  const [feedback, setFeedback] = useState<{ field: Field; text: string } | null>(null);

  async function save(event: FormEvent<HTMLFormElement>, field: Field) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (key: string) => String(data.get(key) ?? "").trim();
    let value;
    switch (field) {
      case "banner": {
        const midnight = new Date();
        midnight.setHours(24, 0, 0, 0);
        value = kind === "closed" ? { kind, text: "Closed today", until: midnight.toISOString() }
          : { kind, text: kind === "notice" ? read("notice") : "" };
        break;
      }
      case "prices":
        value = profile.services.map((_, i) => read(`price-${i}`));
        break;
      case "offer":
        value = read("title") || read("body") ? { title: read("title"), body: read("body") } : null;
        break;
      case "hours":
        value = daySchema.options.filter((day) => openDays.includes(day)).map((day) => ({
          day, open: read(`${day}-open`), close: read(`${day}-close`),
        }));
        break;
    }
    setBusy(field);
    setFeedback(null);
    try {
      const response = await fetch(`/api/sites/${site.editToken}/dashboard`, {
        method: "PATCH", headers: { "Content-Type": "application/json", "If-Match": version },
        body: JSON.stringify({ field, value }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setVersion(result.updatedAt);
      setFeedback({ field, text: "Saved to your live site." });
    } catch (error) {
      setFeedback({ field, text: error instanceof Error && error.message && !error.message.startsWith("Unexpected")
        ? error.message : "Could not save. Please try again." });
    } finally {
      setBusy(null);
    }
  }

  function card(field: Field, title: string, content: ReactNode, canSave = true) {
    return (
      <form onSubmit={(event) => save(event, field)} className="rounded-md border border-hairline bg-pure-white p-5 md:p-6">
        <fieldset disabled={busy !== null} className="min-w-0 space-y-3 text-sm font-medium">
          <legend className="mb-3 text-xl font-medium">{title}</legend>
          {content}
          {canSave && <button className="mt-4 rounded-md bg-carbon px-5 py-3 font-medium text-white disabled:opacity-50">
            {busy === field ? "Saving…" : `Save ${title.toLowerCase()}`}
          </button>}
        </fieldset>
        <div role="status" className="mt-1 text-sm font-medium">{feedback?.field === field && feedback.text}</div>
      </form>
    );
  }

  return (
    <div className="grid items-start gap-4">
      {card("banner", "Site banner", <>
        <label className="block">Show on your site
          <select className={inputClass} value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="none">No banner</option>
            <option value="closed">Closed today</option>
            <option value="notice">Custom notice</option>
          </select>
        </label>
        {kind === "closed" && <p className="text-graphite">Clears at midnight in your local time.</p>}
        {kind === "notice" && <label className="block">Notice
          <input className={inputClass} name="notice" maxLength={140} required defaultValue={activeBanner?.kind === "notice" ? activeBanner.text : ""} />
        </label>}
      </>)}
      {card("prices", "Prices", profile.services.length ? profile.services.map((service, i) =>
        <label className="block" key={i}>{service.name}
          <input className={inputClass} name={`price-${i}`} maxLength={40} defaultValue={service.price} />
        </label>) : <p>Add services in Edit business details to set prices.</p>, !!profile.services.length)}
      {card("hours", "Weekly hours", daySchema.options.map((day) => {
        const entry = profile.hours.find((item) => item.day === day);
        const open = openDays.includes(day);
        return <div key={day} className="grid grid-cols-2 items-center gap-2 border-b border-hairline pb-3 sm:grid-cols-3">
          <label className="col-span-2 flex items-center gap-2 sm:col-span-1">
            <input type="checkbox" checked={open} onChange={(e) => setOpenDays(e.target.checked
              ? [...openDays, day] : openDays.filter((item) => item !== day))} />{DAY_LABELS[day]}
          </label>
          {(["open", "close"] as const).map((side) => <label key={side} className="min-w-0 text-xs text-graphite">
            {side === "open" ? "Opens" : "Closes"}
            <input aria-label={`${DAY_LABELS[day]} ${side}`} className={inputClass + " disabled:opacity-40"}
              name={`${day}-${side}`} type="time" disabled={!open} required={open}
              defaultValue={entry?.[side] ?? (side === "open" ? "09:00" : "17:00")} />
          </label>)}
        </div>;
      }))}
      {card("offer", "Offer", <>
        <p className="text-graphite">Clear both fields to remove the offer.</p>
        <label className="block">Offer title<input className={inputClass} name="title" maxLength={80} defaultValue={profile.offer?.title} /></label>
        <label className="block">Offer details<textarea className={inputClass} name="body" maxLength={240} defaultValue={profile.offer?.body} /></label>
      </>)}
    </div>
  );
}
