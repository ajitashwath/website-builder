import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteRenderer } from "@/components/site-renderer";
import { getStore } from "@/lib/storage";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const site = await getStore().getPublishedBySlug(slug);
  if (!site) return { title: "Site not found" };
  const title = site.profile.area
    ? `${site.profile.name} | ${site.profile.area}`
    : site.profile.name;
  return {
    title,
    description: site.spec.copy.hero.body,
  };
}

export default async function PublishedSitePage({ params }: Props) {
  const { slug } = await params;
  const site = await getStore().getPublishedBySlug(slug);
  if (!site) notFound();
  return <SiteRenderer site={site} />;
}
