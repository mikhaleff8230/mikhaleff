import { Camera, MessageCircle, Play, Send, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { getSiteSettings } from "@/lib/content/repository";
import { getInterfaceCopy } from "@/lib/i18n/copy";

function EditorialLink({ href, label, icon: Icon, direct = false }: { href?: string; label: string; icon: LucideIcon; direct?: boolean }) {
  const content = <><Icon aria-hidden="true" /><span>{label}</span><b aria-hidden="true">{href ? "→" : "—"}</b></>;
  return href ? <a className={direct ? "footer-direct__link" : "footer-social__link"} href={href} target="_blank" rel="noreferrer">{content}</a> : <span className={`${direct ? "footer-direct__link" : "footer-social__link"} is-unavailable`} aria-disabled="true">{content}</span>;
}

export async function SiteFooter({ locale }: { locale: string }) {
  const settings = await getSiteSettings(locale);
  const copy = getInterfaceCopy(locale);
  const labels = copy.footer;
  const footer = settings.footerCopy;
  const directLinks = [
    { href: settings.telegram, label: footer?.telegramLabel || "Telegram", icon: Send },
    { href: settings.whatsapp, label: footer?.whatsappLabel || "WhatsApp", icon: MessageCircle },
    { href: settings.maxUrl, label: footer?.maxLabel || "MAX", icon: MessageCircle, optional: true },
    { href: settings.wechatUrl, label: footer?.wechatLabel || "WeChat", icon: MessageCircle, optional: true },
  ].filter((link) => link.href || (!link.optional && !footer?.hideUnconfiguredLinks));
  const socialLinks = [
    { href: settings.instagram, label: footer?.instagramLabel || "Instagram", icon: Camera },
    { href: settings.youtube, label: footer?.youtubeLabel || "YouTube", icon: Play },
    { href: settings.facebook, label: footer?.facebookLabel || "Facebook", icon: Users },
  ].filter((link) => link.href || !footer?.hideUnconfiguredLinks);

  return (
    <footer className="site-footer">
      <div className="site-footer__brand">
        <Link className="wordmark" href={`/${locale}`}>{footer?.brand || settings.siteTitle}</Link>
        <p>{footer?.copyright || `© ${new Date().getFullYear()} Alexander Mikhaleff.`}<br />{footer?.rights || labels.rights}</p>
      </div>

      <div className="footer-direct">
        <p className="footer-label">{footer?.direct || labels.direct}</p>
        {directLinks.map(({ href, label, icon }, index) => <EditorialLink key={index} href={href} label={label} icon={icon} direct />)}
        <small>{footer?.response || labels.response}</small>
      </div>

      <div className="site-footer__relations">
        <p>{footer?.relations || labels.relations}</p>
        <nav className="footer-social" aria-label="Social media">
          {socialLinks.map(({ href, label, icon }, index) => <EditorialLink key={index} href={href} label={label} icon={icon} />)}
        </nav>
      </div>

      <div className="site-footer__meta">
        {settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
        {settings.location?.trim() && <div><span>{footer?.locationLabel || copy.exhibition.location}</span><p>{settings.location}</p></div>}
        {settings.studioLocation?.trim() && <div><span>{footer?.studioLabel || "Studio location"}</span><p>{settings.studioLocation}</p></div>}
        <a href="#top">{footer?.top || labels.top} ↑</a>
      </div>
    </footer>
  );
}
