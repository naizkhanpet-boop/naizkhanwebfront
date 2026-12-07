import type { Metadata } from 'next';
import BrowsePage from '@/components/BrowsePage';

export const metadata: Metadata = {
  title: 'Үрчлэх амьтад',
  description: 'Шинэ гэр бүл хайж буй нохой, муур болон бусад тэжээвэр амьтад. Үрчлүүлэх зар оруулах нь үнэгүй.'
};
export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  // Энэ хуудсанд үргэлж зөвхөн үрчлүүлэх зарууд
  return <BrowsePage type="pet" searchParams={{ ...sp, category: 'adopt' }} />;
}