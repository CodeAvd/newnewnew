"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import type { ContactSection, SiteMeta } from "@/content/types";

import { PillCta } from "./pill-cta";
import { ThemeToggle } from "./theme-toggle";
import styles from "./floating-contact.module.css";

type FloatingContactProps = {
  contact: ContactSection;
  meta: SiteMeta;
  portraitAlt: string;
  portraitSrc: string;
};

export function FloatingContact({
  contact,
  meta,
  portraitAlt,
  portraitSrc,
}: FloatingContactProps) {
  const [hiddenForHero, setHiddenForHero] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const mediaQuery = window.matchMedia("(max-width: 900px)");
    const hero = document.querySelector("[data-dossier-hero]");

    if (!hero) {
      return;
    }

    let observer: IntersectionObserver | null = null;

    const updateMode = () => {
      if (mediaQuery.matches) {
        observer?.disconnect();
        observer = null;
        setHiddenForHero(false);
        return;
      }

      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          const [entry] = entries;
          setHiddenForHero(Boolean(entry?.isIntersecting));
        },
        {
          threshold: 0.01,
        },
      );

      observer.observe(hero);
    };

    updateMode();
    mediaQuery.addEventListener("change", updateMode);

    return () => {
      mediaQuery.removeEventListener("change", updateMode);
      observer?.disconnect();
    };
  }, []);

  return (
    <aside
      className={[styles.panel, hiddenForHero ? styles.hidden : ""].filter(Boolean).join(" ")}
      aria-label="Floating contact panel"
      data-floating-contact
      data-floating-contact-hidden={hiddenForHero ? "true" : "false"}
    >
      <div className={styles.core}>
        <div className={styles.avatarWrap}>
          <Image
            src={portraitSrc}
            alt={portraitAlt}
            width={96}
            height={96}
            sizes="96px"
            className={styles.avatar}
          />
        </div>

        <div className={styles.copy}>
          <p className={styles.eyebrow}>{contact.eyebrow}</p>
          <strong className={styles.title}>{meta.name}</strong>
          <p className={styles.note}>Open to remote-first support systems and escalation-heavy roles.</p>
        </div>
      </div>

      <div className={styles.actions}>
        <PillCta href={meta.resumeUrl} variant="primary">
          Open resume
        </PillCta>
        <PillCta href={`mailto:${meta.email}`} variant="secondary">
          Email
        </PillCta>
      </div>

      <div className={styles.themeWrap}>
        <ThemeToggle />
      </div>
    </aside>
  );
}
