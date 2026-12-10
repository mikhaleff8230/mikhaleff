import { HeroExperience } from "@/components/home/hero-experience";
import { SiteHeader } from "@/components/navigation/site-header";
import type { HomepageContent } from "@/types/content";

export function Hero({ locale, hero }: { locale: string; hero: HomepageContent["hero"] }) {
  return <><SiteHeader locale={locale} /><HeroExperience hero={hero} /></>;
}
