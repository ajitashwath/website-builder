import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { DashboardForm } from "@/components/builder/dashboard-form";
import { getStore } from "@/lib/storage";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Owner dashboard | Shyft", robots: { index: false, follow: false } };

export default async function DashboardPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const site = await getStore().getByEditToken(token);
  if (!site) notFound();
  if (!site.published) redirect(`/build/${token}/preview`);
  return (
    <main className="mx-auto max-w-3xl font-saans px-5 py-8 text-editorial-ink md:py-12">
      <header className="mb-7 border-b border-hairline pb-6">
        <p className="text-xs font-medium font-saansmono uppercase tracking-caption text-electric-violet">Owner dashboard</p>
        <h1 className="mt-2 break-words text-4xl font-light tracking-tight">{site.profile.name}</h1>
        <nav aria-label="Site tools" className="mt-5 flex flex-wrap gap-4 text-sm font-medium text-electric-violet underline">
          <Link href={`/s/${site.slug}`}>View live site</Link>
          <Link href={`/build/${token}/published`}>Share site</Link>
          <Link href={`/build/${token}/preview`}>Edit layout and text</Link>
          <Link href={`/build/${token}?review=1`}>Edit business details</Link>
        </nav>
      </header>
      <DashboardForm site={site} />
    </main>
  );
}
