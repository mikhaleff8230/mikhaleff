"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const menuLabels = {
  en: { open: "Open menu", close: "Close menu" },
  ru: { open: "Открыть меню", close: "Закрыть меню" },
  zh: { open: "打开菜单", close: "关闭菜单" },
};

type MenuItem = readonly [label: string, href: string];

export function MobileMenu({ locale, items, email, country }: {
  locale: string;
  items: readonly MenuItem[];
  email: string;
  country: string;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const labels = menuLabels[locale as keyof typeof menuLabels] ?? menuLabels.en;

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <button ref={trigger} className="more-button" type="button" aria-label={labels.open}
        aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen((value) => !value)}>
        <span aria-hidden="true">{open ? "×" : "•••"}</span>
      </button>
      <div id="site-menu" className="menu-overlay" data-open={open} inert={!open}>
        <button ref={closeButton} className="menu-overlay__close" type="button" aria-label={labels.close} tabIndex={open ? 0 : -1} onClick={close}>
          <X aria-hidden="true" size={22} />
        </button>
        <div className="menu-overlay__body">
          <nav aria-label="Expanded navigation">
            {items.map(([label, href], index) => (
              <Link key={href} href={href.replace("/en", `/${locale}`)}
                onClick={() => setOpen(false)}><span>0{index + 1}</span>{label}</Link>
            ))}
          </nav>
          <div className="menu-overlay__meta">
            <a href={`mailto:${email}`}>{email}</a>
            <span>{country}</span>
          </div>
        </div>
      </div>
    </>
  );
}
