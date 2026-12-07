import type { Metadata } from 'next';
// Nunito фонтыг өөрсдөө host хийнэ (Кирилл үсэгтэй, Google Fonts-оос хамааралгүй)
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import '@fontsource/nunito/900.css';
import './globals.css';
import { AuthProvider } from '@/lib/auth';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Naizkhan.shop — Шинэ найзаа эндээс ол', template: '%s · Naizkhan.shop' },
  description: 'Нохой, муур болон бүх төрлийн тэжээвэр амьтныг зарах, үрчлэх, алга болсон найзаа хайх, амьтдын бараа, үйлчилгээ нэг дор.',
  icons: { icon: '/logo.png' },
  openGraph: { images: ['/logo.png'], locale: 'mn_MN', siteName: 'Naizkhan.shop' }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn">
      {/* flex column + main flex-1 → агуулга богино үед footer доод талдаа үлдэнэ */}
      <body className="flex min-h-screen flex-col bg-cream font-sans text-brown-ink">
        <AuthProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}