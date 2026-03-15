import type { HTMLAttributes } from "react";

import styles from "./inverse-section.module.css";

type InverseSectionProps = HTMLAttributes<HTMLElement> & {
  innerClassName?: string;
};

export function InverseSection({
  children,
  className,
  innerClassName,
  ...rest
}: InverseSectionProps) {
  return (
    <section className={[styles.section, className].filter(Boolean).join(" ")} {...rest}>
      <div className={[styles.inner, innerClassName].filter(Boolean).join(" ")}>{children}</div>
    </section>
  );
}
