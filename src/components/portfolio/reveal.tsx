"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { PropsWithChildren } from "react";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

export type RevealVariant =
  | "fade-up"
  | "fade"
  | "scale-in"
  | "slide-left"
  | "slide-right"
  | "blur-to-crisp"
  | "stagger";

type RevealProps = PropsWithChildren<{
  className?: string;
  delay?: number;
  distance?: number;
  duration?: number;
  id?: string;
  variant?: RevealVariant;
  staggerChildren?: number;
}>;

function prefersReducedMotion() {
  if (typeof window === "undefined") {
    return true;
  }

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getAnimationConfig(variant: RevealVariant, distance: number) {
  switch (variant) {
    case "fade":
      return { from: { opacity: 0 }, to: { opacity: 1 } };
    case "scale-in":
      return { from: { opacity: 0, scale: 0.94 }, to: { opacity: 1, scale: 1 } };
    case "slide-left":
      return { from: { opacity: 0, x: distance }, to: { opacity: 1, x: 0 } };
    case "slide-right":
      return { from: { opacity: 0, x: -distance }, to: { opacity: 1, x: 0 } };
    case "blur-to-crisp":
      return {
        from: { opacity: 0, y: distance * 0.4, filter: "blur(14px)" },
        to: { opacity: 1, y: 0, filter: "blur(0px)" },
      };
    case "fade-up":
    case "stagger":
    default:
      return { from: { opacity: 0, y: distance }, to: { opacity: 1, y: 0 } };
  }
}

export function RevealItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

export function Reveal({
  children,
  className,
  delay = 0,
  distance = 30,
  duration = 0.85,
  id,
  variant = "fade-up",
  staggerChildren = 0.08,
}: RevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = rootRef.current;

    if (!node || prefersReducedMotion()) {
      return;
    }

    const { from, to } = getAnimationConfig(variant, distance);
    const targets =
      variant === "stagger" ? Array.from(node.children) : [node];

    gsap.set(targets, from);

    const tween = gsap.to(targets, {
      ...to,
      clearProps: "transform,opacity,filter",
      delay,
      duration,
      ease: variant === "blur-to-crisp" ? "expo.out" : "power3.out",
      stagger: variant === "stagger" ? staggerChildren : 0,
      scrollTrigger: {
        trigger: node,
        start: "top 82%",
        once: true,
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(targets, { clearProps: "all" });
    };
  }, [delay, distance, duration, staggerChildren, variant]);

  return (
    <div ref={rootRef} className={className} id={id}>
      {children}
    </div>
  );
}
