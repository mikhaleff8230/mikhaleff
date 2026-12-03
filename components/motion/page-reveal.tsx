"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { useLayoutEffect, type ReactNode } from "react";
import { motionTokens } from "@/lib/motion/tokens";

function RevealedPage({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    window.history.scrollRestoration = "manual";
    if (window.location.hash) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  return (
    <motion.div initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduced ? undefined : { opacity: 0 }} transition={{ duration: reduced ? 0 : motionTokens.duration.base, ease: motionTokens.ease }}>
      {children}
    </motion.div>
  );
}

export function PageReveal({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <RevealedPage key={pathname}>{children}</RevealedPage>
    </AnimatePresence>
  );
}
