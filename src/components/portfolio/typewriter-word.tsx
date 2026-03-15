"use client";

import { useEffect, useMemo, useState } from "react";

import styles from "./typewriter-word.module.css";

type TypewriterWordProps = {
  words: string[];
  className?: string;
};

export function TypewriterWord({ words, className }: TypewriterWordProps) {
  const safeWords = useMemo(() => (words.length > 0 ? words : ["clarity"]), [words]);
  const [displayedWord, setDisplayedWord] = useState(safeWords[0]);
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(mediaQuery.matches);

    sync();
    mediaQuery.addEventListener("change", sync);

    return () => mediaQuery.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const syncId = window.setTimeout(() => {
      setDisplayedWord(safeWords[0]);
    }, 0);

    return () => {
      window.clearTimeout(syncId);
    };
  }, [safeWords]);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    if (safeWords.length === 1) {
      return;
    }

    let timeoutId = 0;
    let currentWordIndex = 0;
    let currentCharIndex = safeWords[0].length;
    let isDeleting = true;
    let cancelled = false;

    const tick = () => {
      if (cancelled) {
        return;
      }

      if (isDeleting) {
        currentCharIndex -= 1;
        setDisplayedWord(safeWords[currentWordIndex].slice(0, currentCharIndex));

        if (currentCharIndex === 0) {
          isDeleting = false;
          currentWordIndex = (currentWordIndex + 1) % safeWords.length;
          timeoutId = window.setTimeout(tick, 220);
          return;
        }

        timeoutId = window.setTimeout(tick, 44 + Math.random() * 24);
        return;
      }

      const nextWord = safeWords[currentWordIndex];
      currentCharIndex += 1;
      setDisplayedWord(nextWord.slice(0, currentCharIndex));

      if (currentCharIndex === nextWord.length) {
        isDeleting = true;
        timeoutId = window.setTimeout(tick, 1700);
        return;
      }

      timeoutId = window.setTimeout(tick, 72 + Math.random() * 36);
    };

    timeoutId = window.setTimeout(tick, 1800);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [reduceMotion, safeWords]);

  return (
    <span
      className={`${styles.word} ${className ?? ""}`.trim()}
      style={{
        ["--typewriter-width" as string]: `${Math.max(...safeWords.map((word) => word.length))}ch`,
      }}
      aria-hidden="true"
    >
      <span>{displayedWord}</span>
      <span className={styles.cursor} aria-hidden="true" />
    </span>
  );
}
