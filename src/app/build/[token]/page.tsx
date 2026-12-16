import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuestionFlow } from "@/components/builder/question-flow";
import { QUESTIONS } from "@/lib/questions";
import { getStore } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Build your site",
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ review?: string }>;
};

export default async function BuildPage({ params, searchParams }: Props) {
  const { token } = await params;
  const query = await searchParams;
  const site = await getStore().getByEditToken(token);
  if (!site) notFound();

  const savedStep = site.draft?.step ?? 0;
  const review = query.review === "1";
  const initialStep = review ? 0 : Math.min(savedStep, QUESTIONS.length - 1);

  return (
    <QuestionFlow token={token} initialProfile={site.profile} initialStep={initialStep} />
  );
}
