import { ContactBand } from "@/components/home/contact-band";
import { Exhibitions } from "@/components/home/exhibitions";
import { Hero } from "@/components/home/hero";
import { HomeFilm, HomeStudioFeature } from "@/components/home/home-film";
import { SelectedWorks } from "@/components/home/selected-works";
import { Statement } from "@/components/home/statement";
import { SiteFooter } from "@/components/layout/site-footer";
import type { HomepageContent } from "@/types/content";

export function Homepage({ locale, content }: { locale: string; content: HomepageContent }) {
  return (
    <main id="top" className="home-page">
      <Hero locale={locale} hero={content.hero} />
      <Statement locale={locale} content={content.statement} />
      {content.film.enabled && <HomeFilm content={content.film} />}
      <SelectedWorks locale={locale} content={content.selectedWorks} />
      <HomeStudioFeature locale={locale} content={content.studioFeature} />
      <Exhibitions locale={locale} content={content.exhibitions} />
      <ContactBand locale={locale} content={content.contact} />
      <SiteFooter locale={locale} />
    </main>
  );
}
