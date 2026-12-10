import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArtworkDetailExperience } from "@/components/artwork/artwork-detail-experience";
import { ArtworkDetailImage, ArtworkGalleryProvider } from "@/components/artwork/artwork-gallery";
import { ArtworkOpeningGallery } from "@/components/artwork/artwork-opening-gallery";
import { ArtworkInteriors } from "@/components/artwork/artwork-interiors";
import { ArtworkVideoBlock } from "@/components/artwork/artwork-video";
import { BackToExhibition } from "@/components/artwork/back-to-exhibition";
import { ViewInSpaceSection } from "@/components/artwork/view-in-space-section";
import { InquiryDialog } from "@/components/forms/inquiry-dialog";
import { ContactForm } from "@/components/forms/contact-form";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/navigation/site-header";
import { getArtworks, getInteriorScenes, getSiteSettings } from "@/lib/content/repository";
import { isSupportedLocale } from "@/lib/i18n/config";
import { getInterfaceCopy } from "@/lib/i18n/copy";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const artwork = (await getArtworks(locale)).find((item) => item.slug === slug);
  return artwork ? buildLocalizedMetadata({ locale, path: `/works/${slug}`, title: artwork.title, description: `${artwork.title}, ${artwork.year}. ${artwork.medium}, ${artwork.dimensions}.`, image: (artwork.primaryImage ?? artwork.image).src }) : {};
}

export default async function ArtworkPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isSupportedLocale(locale)) notFound();

  const [artworks, interiorScenes, settings] = await Promise.all([getArtworks(locale), getInteriorScenes(locale), getSiteSettings(locale)]);
  const artwork = artworks.find((item) => item.slug === slug);
  const labels = getInterfaceCopy(locale).artwork;
  const inquiryLabels = getInterfaceCopy(locale).artworkInquiry;
  if (!artwork) notFound();

  const primaryImage = artwork.primaryImage ?? artwork.image;
  const galleryImages = [primaryImage, ...(artwork.detailImages ?? []), ...(artwork.textureImages ?? [])].filter((image, index, images) => images.findIndex((candidate) => `${candidate.src}|${candidate.position ?? ""}|${candidate.alt}` === `${image.src}|${image.position ?? ""}|${image.alt}`) === index);
  const detailPreviews = galleryImages.slice(1);
  const preferredInteriorScene = interiorScenes.find((scene) => scene.slug === artwork.preferredInteriorSceneSlug) ?? interiorScenes[0];
  const spacePreview = preferredInteriorScene?.image;
  const viewInSpaceAvailable = artwork.viewInSpaceEnabled !== false && interiorScenes.length > 0;
  const interiorImages = artwork.interiorImages ?? [];
  const inquiryArtwork = { slug: artwork.slug, title: artwork.title };
  const phone = settings.phone?.replace(/[^+\d]/g, "");
  const sectionLinks = ["#artwork", "#about-work", ...(detailPreviews.length ? ["#details"] : []), ...(artwork.video ? ["#film"] : []), ...(viewInSpaceAvailable ? ["#view-in-space"] : []), ...(interiorImages.length ? ["#interior-gallery"] : []), "#artwork-inquiry"]
    .map((href, index) => ({ href, label: String(index + 1).padStart(2, "0") }));
  const displayedPrice = artwork.showPrice && typeof artwork.price === "number"
    ? `${new Intl.NumberFormat(locale === "ru" ? "ru-RU" : locale === "zh" ? "zh-CN" : "en-US").format(artwork.price)} ${artwork.currency || "USD"}`
    : null;
  const priceLabel = labels.price;
  const jsonLdImage = primaryImage.src.startsWith("http") ? primaryImage.src : `https://mikhaleff.art${primaryImage.src}`;
  const jsonLd = { "@context": "https://schema.org", "@type": "VisualArtwork", name: artwork.title, dateCreated: artwork.year, artMedium: artwork.medium, width: artwork.dimensions, creator: { "@type": "Person", name: "Alexander Mikhaleff" }, image: jsonLdImage };

  return (
    <main className="artwork-page" id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader locale={locale} />
      <ArtworkGalleryProvider artwork={artwork} images={galleryImages}>
        <ArtworkDetailExperience>
        <section className="artwork-detail-opening" id="artwork" aria-labelledby="artwork-title" data-scroll-scene="gallery">
          <div className="artwork-detail__back"><BackToExhibition locale={locale} /></div>
          <ArtworkOpeningGallery exhibitionImage={spacePreview} sectionLinks={sectionLinks}>
            <div className="artwork-meta__heading">
              <h1 id="artwork-title">{artwork.title}</h1>
              <span className="artwork-meta__year">{artwork.year}</span>
            </div>
            <dl>
              <div><dt>{labels.medium}</dt><dd>{artwork.medium}</dd></div>
              <div><dt>{labels.dimensions}</dt><dd>{artwork.dimensions}</dd></div>
              <div><dt>{labels.status}</dt><dd>{artwork.status}</dd></div>
              {displayedPrice && <div><dt>{priceLabel}</dt><dd>{displayedPrice}</dd></div>}
            </dl>
            <InquiryDialog artwork={inquiryArtwork} locale={locale} />
            {artwork.artistComment && <div className="artwork-comment"><p>“{artwork.artistComment}”</p><a href="#about-work">Read more <span>→</span></a></div>}
          </ArtworkOpeningGallery>
        </section>

        <section className="artwork-about" id="about-work" data-scroll-scene="about">
          <div className="artwork-section-label"><span>{labels.about}</span></div>
          <p className="artwork-about__copy">{artwork.description}</p>
          <dl className="artwork-about__facts">
            <div><dt>{labels.year}</dt><dd>{artwork.year}</dd></div>
            <div><dt>{labels.medium}</dt><dd>{artwork.medium}</dd></div>
            <div><dt>{labels.dimensions}</dt><dd>{artwork.dimensions}</dd></div>
            <div><dt>{labels.collection}</dt><dd>{artwork.series}</dd></div>
            <div><dt>{labels.status}</dt><dd>{artwork.status}</dd></div>
          </dl>
        </section>

        {detailPreviews.length > 0 && <section className="artwork-details" id="details" data-scroll-scene="details">
          <div className="artwork-section-label"><span>{labels.details}</span></div>
          <div className="artwork-details__grid">
            {detailPreviews.map((detail, index) => <figure key={`${detail.src}-large-${index}`}><ArtworkDetailImage index={index + 1} /><figcaption>Detail {String(index + 1).padStart(2, "0")} <b>↗</b></figcaption></figure>)}
          </div>
        </section>}

        {artwork.video && <section className="artwork-video-section" id="film" data-scroll-scene="film"><ArtworkVideoBlock video={artwork.video} /></section>}

        {viewInSpaceAvailable && <ViewInSpaceSection artwork={artwork} scenes={interiorScenes} locale={locale} />}

        </ArtworkDetailExperience>
      </ArtworkGalleryProvider>
      {interiorImages.length > 0 && <ArtworkInteriors images={interiorImages} label={inquiryLabels.interiors} previous={inquiryLabels.previousImage} next={inquiryLabels.nextImage} />}
      <section className="artwork-inquiry" id="artwork-inquiry" aria-labelledby="artwork-inquiry-title">
        <div>
          <h2 id="artwork-inquiry-title">{inquiryLabels.request}</h2>
          <div className="artwork-inquiry__links">
            {phone && <a className="text-link" href={`tel:${phone}`}>{inquiryLabels.call}</a>}
            {settings.instagram && <a className="text-link" href={settings.instagram}>Instagram</a>}
            {settings.whatsapp && <a className="text-link" href={settings.whatsapp}>WhatsApp</a>}
            {settings.maxUrl && <a className="text-link" href={settings.maxUrl}>MAX</a>}
            {settings.wechatUrl && <a className="text-link" href={settings.wechatUrl}>WeChat</a>}
            {settings.email && <a className="text-link" href={`mailto:${settings.email}`}>{settings.email}</a>}
          </div>
        </div>
        <ContactForm artwork={inquiryArtwork} compact locale={locale} />
      </section>
      <SiteFooter locale={locale} />
    </main>
  );
}
