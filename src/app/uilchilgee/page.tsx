import type { Metadata } from 'next';
import BrowsePage from '@/components/BrowsePage';

export const metadata: Metadata = { title: 'Үйлчилгээ' };
export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <BrowsePage type="service" searchParams={await searchParams} />;
}
