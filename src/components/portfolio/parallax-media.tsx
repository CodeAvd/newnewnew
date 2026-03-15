"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

import styles from "./parallax-media.module.css";

gsap.registerPlugin(ScrollTrigger);

function prefersReducedMotion() {
  if (typeof window === "undefined") {
    return true;
  }

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type ParallaxMediaProps = {
  children: ReactNode;
  className?: string;
  mediaClassName?: string;
  strength?: number;
};

export function ParallaxMedia({
  children,
  className,
  mediaClassName,
  strength = 14,
}: ParallaxMediaProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const media = mediaRef.current;

    if (!root || !media || prefersReducedMotion()) {
      return;
    }

    const tween = gsap.fromTo(
      media,
      { yPercent: -strength * 0.45, scale: 1.04 },
      {
        yPercent: strength,
        scale: 1,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(media, { clearProps: "transform" });
    };
  }, [strength]);

  return (
    <div ref={rootRef} className={[styles.frame, className].filter(Boolean).join(" ")} data-parallax-media>
      <div ref={mediaRef} className={[styles.media, mediaClassName].filter(Boolean).join(" ")}>
        {children}
      </div>
    </div>
  );
}
