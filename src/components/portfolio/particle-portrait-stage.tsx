"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import styles from "./particle-portrait-stage.module.css";

type ParticlePortraitStageProps = {
  imageSrc: string;
  imageAlt: string;
  label: string;
  title: string;
  caption: string;
  className?: string;
};

type PortraitParticle = {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  brightness: number;
};

type TrailParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  size: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function ParticlePortraitStage({
  imageSrc,
  imageAlt,
  label,
  title,
  caption,
  className,
}: ParticlePortraitStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const portraitCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const trailCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [interactive, setInteractive] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateMode = () => {
      setInteractive(!mediaQuery.matches && window.innerWidth >= 900);
    };

    updateMode();
    mediaQuery.addEventListener("change", updateMode);
    window.addEventListener("resize", updateMode);

    return () => {
      mediaQuery.removeEventListener("change", updateMode);
      window.removeEventListener("resize", updateMode);
    };
  }, []);

  useEffect(() => {
    if (interactive) {
      return;
    }

    const resetId = window.setTimeout(() => {
      setIsReady(false);
    }, 0);

    return () => {
      window.clearTimeout(resetId);
    };
  }, [interactive]);

  useEffect(() => {
    const stage = stageRef.current;
    const media = mediaRef.current;
    const portraitCanvas = portraitCanvasRef.current;
    const trailCanvas = trailCanvasRef.current;
    const cursor = cursorRef.current;

    if (!stage || !media || !portraitCanvas || !trailCanvas || !cursor || !interactive) {
      return;
    }

    const portraitContext = portraitCanvas.getContext("2d");
    const trailContext = trailCanvas.getContext("2d");

    if (!portraitContext || !trailContext) {
      return;
    }

    let animationFrameId = 0;
    let cleanupResize = 0;
    let disposed = false;
    let dpr = 1;
    let portraitParticles: PortraitParticle[] = [];
    const trailParticles: TrailParticle[] = [];
    const pointer = { x: -200, y: -200, insideStage: false };
    const mediaPointer = { x: -200, y: -200, insideMedia: false };

    const image = new window.Image();
    image.decoding = "async";
    image.src = imageSrc;

    const positionCursor = (x: number, y: number, visible: boolean) => {
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${visible ? 1 : 0.86})`;
      cursor.classList.toggle(styles.cursorVisible, visible);
    };

    const resizeCanvases = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      const stageRect = stage.getBoundingClientRect();
      trailCanvas.width = Math.round(stageRect.width * dpr);
      trailCanvas.height = Math.round(stageRect.height * dpr);
      trailCanvas.style.width = `${stageRect.width}px`;
      trailCanvas.style.height = `${stageRect.height}px`;

      const mediaRect = media.getBoundingClientRect();
      portraitCanvas.width = Math.round(mediaRect.width * dpr);
      portraitCanvas.height = Math.round(mediaRect.height * dpr);
      portraitCanvas.style.width = `${mediaRect.width}px`;
      portraitCanvas.style.height = `${mediaRect.height}px`;

      if (image.complete) {
        buildPortraitParticles();
      }
    };

    const buildPortraitParticles = () => {
      if (!portraitCanvas.width || !portraitCanvas.height) {
        return;
      }

      const offscreen = document.createElement("canvas");
      offscreen.width = portraitCanvas.width;
      offscreen.height = portraitCanvas.height;
      const offscreenContext = offscreen.getContext("2d");

      if (!offscreenContext) {
        return;
      }

      offscreenContext.clearRect(0, 0, offscreen.width, offscreen.height);

      const scale = Math.max(
        offscreen.width / image.naturalWidth,
        offscreen.height / image.naturalHeight,
      );
      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;
      const offsetX = (offscreen.width - drawWidth) / 2;
      const offsetY = (offscreen.height - drawHeight) / 2;

      offscreenContext.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);

      const { data, width, height } = offscreenContext.getImageData(
        0,
        0,
        offscreen.width,
        offscreen.height,
      );

      const step = Math.max(5, Math.round(6 * dpr));
      const particles: PortraitParticle[] = [];

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const index = (y * width + x) * 4;
          const alpha = data[index + 3];

          if (alpha < 52) {
            continue;
          }

          const red = data[index];
          const green = data[index + 1];
          const blue = data[index + 2];
          const brightness = (red * 0.299 + green * 0.587 + blue * 0.114) / 255;

          if (brightness < 0.08) {
            continue;
          }

          particles.push({
            x,
            y,
            baseX: x,
            baseY: y,
            vx: 0,
            vy: 0,
            size: clamp(step * 0.27 * (0.8 + brightness * 0.8), 1.2 * dpr, 4.6 * dpr),
            alpha: clamp(alpha / 255, 0.3, 0.9),
            brightness,
          });
        }
      }

      portraitParticles = particles;
      setIsReady(true);
    };

    const spawnTrail = (x: number, y: number) => {
      for (let index = 0; index < 2; index += 1) {
        if (trailParticles.length > 140) {
          break;
        }

        trailParticles.push({
          x: x * dpr,
          y: y * dpr,
          vx: (Math.random() - 0.5) * 1.9 * dpr,
          vy: (Math.random() - 0.5) * 1.9 * dpr,
          life: 1,
          decay: 0.017 + Math.random() * 0.018,
          size: (1.4 + Math.random() * 2.6) * dpr,
        });
      }
    };

    const syncPointer = (clientX: number, clientY: number) => {
      const stageRect = stage.getBoundingClientRect();
      pointer.x = clientX - stageRect.left;
      pointer.y = clientY - stageRect.top;
      pointer.insideStage = true;
      positionCursor(pointer.x, pointer.y, true);
      spawnTrail(pointer.x, pointer.y);

      const mediaRect = media.getBoundingClientRect();
      mediaPointer.insideMedia =
        clientX >= mediaRect.left &&
        clientX <= mediaRect.right &&
        clientY >= mediaRect.top &&
        clientY <= mediaRect.bottom;

      if (mediaPointer.insideMedia) {
        mediaPointer.x = (clientX - mediaRect.left) * dpr;
        mediaPointer.y = (clientY - mediaRect.top) * dpr;
      } else {
        mediaPointer.x = -400;
        mediaPointer.y = -400;
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      syncPointer(event.clientX, event.clientY);
    };

    const handlePointerLeave = () => {
      pointer.insideStage = false;
      mediaPointer.insideMedia = false;
      positionCursor(pointer.x, pointer.y, false);
    };

    const animate = () => {
      if (disposed) {
        return;
      }

      animationFrameId = window.requestAnimationFrame(animate);

      trailContext.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
      portraitContext.clearRect(0, 0, portraitCanvas.width, portraitCanvas.height);

      const radius = 120 * dpr;

      for (let index = trailParticles.length - 1; index >= 0; index -= 1) {
        const particle = trailParticles[index];
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.05 * dpr;
        particle.life -= particle.decay;

        if (particle.life <= 0) {
          trailParticles.splice(index, 1);
          continue;
        }

        trailContext.globalAlpha = particle.life * 0.7;
        trailContext.fillStyle = "rgb(252, 18, 52)";
        trailContext.beginPath();
        trailContext.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2);
        trailContext.fill();
      }

      trailContext.globalAlpha = 1;

      for (const particle of portraitParticles) {
        if (mediaPointer.insideMedia) {
          const dx = particle.x - mediaPointer.x;
          const dy = particle.y - mediaPointer.y;
          const distance = Math.hypot(dx, dy);

          if (distance < radius && distance > 0.001) {
            const force = ((radius - distance) / radius) * 1.45;
            particle.vx += (dx / distance) * force;
            particle.vy += (dy / distance) * force;
          }
        }

        particle.vx += (particle.baseX - particle.x) * 0.018;
        particle.vy += (particle.baseY - particle.y) * 0.018;
        particle.vx *= 0.89;
        particle.vy *= 0.89;
        particle.x += particle.vx;
        particle.y += particle.vy;

        const tintMix = clamp(particle.brightness * 0.9, 0, 1);
        const red = Math.round(214 + tintMix * 32);
        const green = Math.round(193 + tintMix * 24);
        const blue = Math.round(177 + tintMix * 18);

        portraitContext.fillStyle = `rgba(${red}, ${green}, ${blue}, ${particle.alpha})`;
        portraitContext.beginPath();
        portraitContext.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        portraitContext.fill();
      }
    };

    const queueResize = () => {
      window.clearTimeout(cleanupResize);
      cleanupResize = window.setTimeout(resizeCanvases, 120);
    };

    image.addEventListener("load", resizeCanvases);
    if (image.complete) {
      resizeCanvases();
    }

    stage.addEventListener("pointermove", handlePointerMove);
    stage.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("resize", queueResize);
    animationFrameId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(animationFrameId);
      window.clearTimeout(cleanupResize);
      image.removeEventListener("load", resizeCanvases);
      stage.removeEventListener("pointermove", handlePointerMove);
      stage.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("resize", queueResize);
    };
  }, [imageSrc, interactive]);

  const rootClassName = [
    styles.stage,
    className,
    interactive && isReady ? styles.ready : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={stageRef}
      className={rootClassName}
      data-scroll-sequence
      data-scroll-mode={interactive && isReady ? "interactive" : "poster"}
    >
      <canvas ref={trailCanvasRef} className={styles.trailCanvas} aria-hidden="true" />
      <div className={styles.noise} aria-hidden="true" />

      <div className={styles.stageMeta} aria-hidden="true">
        <span>{label}</span>
        <span>Motion-reactive portrait study</span>
      </div>

      <div ref={mediaRef} className={styles.mediaFrame} role="img" aria-label={imageAlt}>
        <canvas ref={portraitCanvasRef} className={styles.portraitCanvas} aria-hidden="true" />
        <Image className={styles.fallbackImage} src={imageSrc} alt="" fill sizes="(max-width: 900px) 100vw, 44vw" />
        <div className={styles.mediaGlow} aria-hidden="true" />
        <div className={styles.scanTag} aria-hidden="true">
          <span className={styles.scanDot} />
          <span>cursor dispersal active</span>
        </div>
      </div>

      <div className={styles.stageFooter}>
        <div className={styles.footerCopy}>
          <p className={styles.footerTitle}>{title}</p>
          <p className={styles.footerCaption}>{caption}</p>
        </div>
      </div>

      <div ref={cursorRef} className={styles.cursor} aria-hidden="true">
        <span />
      </div>
    </div>
  );
}
