import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { notFound } from 'next/navigation';
import LegalPage from '@/src/views/LegalPage';

/**
 * Legal pages: /privacy, /terms, /refund, /data-deletion, /cookies, /disclaimer.
 * Razorpay checks that these exist on your live site during account activation.
 * They are rendered to static HTML at build time from src/legal/*.md.
 */
const DOCS = {
  privacy: 'Privacy Policy',
  terms: 'Terms of Service',
  refund: 'Refund & Cancellation Policy',
  'data-deletion': 'Account & Data Deletion',
  cookies: 'Cookie Policy',
  disclaimer: 'Disclaimer',
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(DOCS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return { title: `${DOCS[slug]} · bhaktiGuru` };
}

export default async function Page({ params }) {
  const { slug } = await params;
  if (!DOCS[slug]) notFound();
  const content = await readFile(path.join(process.cwd(), 'src', 'legal', `${slug}.md`), 'utf8');
  return <LegalPage slug={slug} title={DOCS[slug]} content={content} />;
}
