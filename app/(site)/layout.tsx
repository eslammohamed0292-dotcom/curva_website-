import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import { getCategories, getSettings } from '@/lib/data';

export const revalidate = 60;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      {settings.announcement_text && <div className="bg-ink px-5 py-2.5 text-center text-sm tracking-wide text-paper">{settings.announcement_text}</div>}
      <Header categories={categories.filter((c) => c.show_in_menu)} />
      <main id="main">{children}</main>
      <Footer categories={categories.filter((c) => c.show_in_menu)} settings={settings} />
    </>
  );
}
