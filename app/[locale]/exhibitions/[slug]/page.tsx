import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/navigation/site-header";
import { getArtworks, getExhibitions } from "@/lib/content/repository";
import { isSupportedLocale } from "@/lib/i18n/config";
import { getInterfaceCopy } from "@/lib/i18n/copy";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import type { ExhibitionPhoto } from "@/types/content";

export const dynamic = "force-dynamic";

function ExhibitionFigure({ photo, lead = false }: { photo: ExhibitionPhoto; lead?: boolean }) {
  return (
    <figure className={lead ? "exhibition-photo exhibition-photo--lead" : "exhibition-photo"}>
      <a href={photo.src}>
        <Image src={photo.src} alt={photo.alt} width={photo.width || 1200} height={photo.height || 800} priority={lead} sizes={lead ? "(max-width: 760px) 94vw, 82vw" : "(max-width: 760px) 94vw, 40vw"} />
      </a>
      {(photo.caption || photo.photographer) && <figcaption>{[photo.caption, photo.photographer].filter(Boolean).join(" · ")}</figcaption>}
    </figure>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const exhibition = (await getExhibitions(locale)).find((item) => item.slug === slug);
  return exhibition ? buildLocalizedMetadata({ locale, path: `/exhibitions/${slug}`, title: exhibition.seoTitle || exhibition.title, description: exhibition.seoDescription || exhibition.introduction, image: exhibition.seoImageSrc || exhibition.image.src }) : {};
}

export default async function ExhibitionDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isSupportedLocale(locale)) notFound();
  const labels = getInterfaceCopy(locale).exhibition;
  const exhibitions = await getExhibitions(locale);
  const index = exhibitions.findIndex((item) => item.slug === slug);
  const exhibition = exhibitions[index];
  if (!exhibition) notFound();
  const artworks = exhibition.showArtworks && exhibition.artworkSlugs.length ? await getArtworks(locale) : [];
  const works = exhibition.artworkSlugs.map((artworkSlug) => artworks.find((artwork) => artwork.slug === artworkSlug)).filter((artwork) => artwork !== undefined);
  const next = exhibitions.length > 1 ? exhibitions[(index + 1) % exhibitions.length] : undefined;
  const [lead, ...photos] = exhibition.photos || [exhibition.image];
  const location = [exhibition.city, exhibition.country].filter(Boolean).join(", ");
  const description = exhibition.description === exhibition.introduction ? undefined : exhibition.description;
  const jsonLd = { "@context": "https://schema.org", "@type": "ExhibitionEvent", name: exhibition.title, startDate: exhibition.dates.split(" — ")[0] || undefined, location: { "@type": "Place", name: exhibition.venue, address: location }, description: exhibition.introduction };

  return (
    <main className="exhibition-detail">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader locale={locale} />
      <article className="exhibition-detail__article">
        <header className="exhibition-detail__header">
          <Link className="text-link" href={`/${locale}/exhibitions`}>← {labels.back}</Link>
          {exhibition.format && <p className="eyebrow">{exhibition.format}</p>}
          <h1>{exhibition.title}</h1>
          <div className="exhibition-detail__meta">
            {[exhibition.venue, location, exhibition.dates].filter(Boolean).map((value, i) => <span key={i}>{value}</span>)}
          </div>
        </header>
        {lead && <ExhibitionFigure photo={lead} lead />}
        {(exhibition.introduction || description) && (
          <div className="exhibition-detail__description">
            {exhibition.introduction && <p>{exhibition.introduction}</p>}
            {description && <p>{description}</p>}
          </div>
        )}
        {photos.length > 0 && (
          <section className="exhibition-detail__gallery">
            <h2>{labels.photos}</h2>
            <div>{photos.map((photo, i) => <ExhibitionFigure photo={photo} key={`${photo.src}-${i}`} />)}</div>
          </section>
        )}
        {works.length > 0 && (
          <section className="exhibition-works">
            <h2>{labels.works}</h2>
            <div>{works.map((artwork) => <Link href={`/${locale}/works/${artwork.slug}`} key={artwork.slug}><span><Image src={artwork.image.src} alt={artwork.image.alt} fill sizes="(max-width: 760px) 45vw, 26vw" /></span><strong>{artwork.title}</strong><small>{artwork.year}</small></Link>)}</div>
          </section>
        )}
        {next && <Link className="text-link exhibition-detail__next" href={`/${locale}/exhibitions/${next.slug}`}>{labels.next} · {next.title} <span aria-hidden="true">→</span></Link>}
      </article>
      <SiteFooter locale={locale} />
    </main>
  );
}
