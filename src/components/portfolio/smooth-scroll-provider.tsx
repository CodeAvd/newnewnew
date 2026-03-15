"use client";

import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger);

function shouldReduceMotion() {
  if (typeof window === "undefined") {
    return true;
  }

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (shouldReduceMotion()) {
      document.documentElement.dataset.lenis = "off";
      return;
    }

    const lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
    });

    document.documentElement.dataset.lenis = "on";

    const update = ({ scroll }: { scroll: number }) => {
      ScrollTrigger.update();
      document.documentElement.style.setProperty("--lenis-scroll", `${scroll}`);
    };

    lenis.on("scroll", update);

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = window.requestAnimationFrame(raf);
    };

    frame = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(frame);
      lenis.off("scroll", update);
      lenis.destroy();
      document.documentElement.dataset.lenis = "off";
      document.documentElement.style.removeProperty("--lenis-scroll");
    };
  }, []);

  return <>{children}</>;
}
