import Link from "next/link";
import Image from "next/image";
import { MobileMenu } from "@/components/navigation/mobile-menu";
import { ThemeToggle } from "@/components/navigation/theme-toggle";
import { LanguageLinks } from "@/components/navigation/language-links";
import { NavigationLinks } from "@/components/navigation/navigation-links";
import { HeaderContactMenu } from "@/components/navigation/header-contact-menu";
import { getInterfaceCopy } from "@/lib/i18n/copy";
import { getLanguages } from "@/lib/i18n/languages";
import { getSiteSettings } from "@/lib/content/repository";

const navigation = [
  ["works", "/en/works"], ["collections", "/en/collections"],
  ["exhibitions", "/en/exhibitions"], ["about", "/en/about"],
  ["journal", "/en/journal"], ["contact", "/en/contact"],
] as const;

const navigationAliases: Record<string, readonly string[]> = {
  works: ["works", "artworks"],
  collections: ["collections", "series"],
};

export async function SiteHeader({ locale }: { locale: string }) {
  const [languages, settings] = await Promise.all([getLanguages(), getSiteSettings(locale)]);
  const labels = getInterfaceCopy(locale).nav;
  const menu = settings.navigation ?? navigation.map(([key]) => ({ key, label: undefined, hidden: false }));
  const seen = new Set<string>();
  const items = menu.flatMap(({ key, label, hidden }) => {
    const index = navigation.findIndex(([page]) => (navigationAliases[page] ?? [page]).includes(key?.trim().toLowerCase()));
    if (index < 0) return [];
    const [page, href] = navigation[index];
    if (seen.has(page)) return [];
    seen.add(page);
    return hidden ? [] : [[label?.trim() || labels[index], href] as const];
  });
  const logoText = settings.headerLogoText?.trim() || "ALEXANDER\nMIKHALEFF";
  const menuEmail = settings.email?.trim() || "art@mikhaleff.art";
  const menuCountry = settings.location?.split("/", 1)[0].trim() || "Russia";
  return (
    <header className="site-header">
      <Link className="wordmark header-wordmark" href={`/${locale}`}>
        {settings.headerLogoMode === "image" ? (
          <span className="header-wordmark__image">
            <Image src={settings.headerLogoSrc || "/mikhaleff-logo.png"} alt={logoText.replace(/\s+/g, " ")} fill sizes="192px" />
          </span>
        ) : logoText}
      </Link>
      <nav className="site-nav" aria-label="Main navigation">
        <NavigationLinks locale={locale} items={items} />
      </nav>
      <div className="header-actions">
        <nav className="language-nav" aria-label="Languages">
          <LanguageLinks locale={locale} languages={languages} />
        </nav>
        <ThemeToggle />
        <HeaderContactMenu contact={{ telegram: settings.telegram, whatsapp: settings.whatsapp, maxUrl: settings.maxUrl, wechatUrl: settings.wechatUrl }} />
        <MobileMenu locale={locale} items={items} email={menuEmail} country={menuCountry} />
      </div>
    </header>
  );
}
