import Image from "next/image";
import Link from "next/link";
import type { HomepageContent } from "@/types/content";

const studioCopy = {
  en: { title: "In the studio", description: "A closer look at the painting process, from the first layers to the finished work.", link: "About the artist" },
  ru: { title: "В студии художника", description: "Как рождается картина — от первых слоёв краски до завершённой работы.", link: "Об авторе" },
  zh: { title: "走进工作室", description: "近距离了解绘画过程，从最初的色层到完成作品。", link: "关于艺术家" },
};

function FilmMedia({ src, poster, alt, label, priority = false }: { src?: string; poster: string; alt: string; label: string; priority?: boolean }) {
  return <div className="home-film-media">
    {src ? <video src={src} poster={poster} controls playsInline preload={priority ? "metadata" : "none"} aria-label={label} />
      : <Image src={poster} alt={alt} fill priority={priority} sizes={priority ? "100vw" : "(max-width: 767px) 100vw, 55vw"} />}
  </div>;
}

export function HomeFilm({ content, artist }: { content: HomepageContent["film"]; artist: string }) {
  return (
    <section className="home-film">
      <h1 className="sr-only">{artist}</h1>
      <FilmMedia src={content.src} poster={content.poster.src} alt={content.poster.alt} label={content.title || artist} priority />
      <div className="home-film__caption">
        {content.eyebrow && <p className="eyebrow">{content.eyebrow}</p>}
        {content.title && <h2>{content.title}</h2>}
        {content.caption && <p>{content.caption}</p>}
      </div>
    </section>
  );
}

export function HomeStudioFeature({ locale, content }: { locale: string; content?: HomepageContent["studioFeature"] }) {
  const copy = studioCopy[locale as keyof typeof studioCopy] ?? studioCopy.en;
  const title = content?.title || copy.title;
  return (
    <section className="home-studio" aria-labelledby="home-studio-title">
      <div className="home-studio__copy">
        <h2 id="home-studio-title">{title}</h2>
        <p>{content?.description || copy.description}</p>
        <Link href={`/${locale}/about`}>{content?.linkLabel || copy.link}</Link>
      </div>
      <FilmMedia src={content?.src} poster={content?.poster?.src || "/studio/artist-studio-placeholder.png"} alt={content?.poster?.alt || title} label={title} />
    </section>
  );
}
