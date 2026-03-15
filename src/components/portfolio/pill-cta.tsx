import Link from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";

import { getExternalLinkProps } from "@/lib/url-utils";

import styles from "./pill-cta.module.css";

type PillCtaProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode;
  className?: string;
  href: string;
  size?: "md" | "lg";
  variant?: "primary" | "secondary";
  dataPrimaryCta?: boolean;
};

function getClassName(
  variant: PillCtaProps["variant"],
  size: PillCtaProps["size"],
  className?: string,
) {
  return [
    styles.cta,
    variant === "primary" ? styles.primary : styles.secondary,
    size === "lg" ? styles.large : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
}

export function PillCta({
  children,
  className,
  dataPrimaryCta = false,
  href,
  size = "md",
  variant = "secondary",
  ...rest
}: PillCtaProps) {
  const content = (
    <>
      <span className={styles.border} aria-hidden="true" />
      <span className={styles.ripple} aria-hidden="true" />
      <span className={styles.title}>{children}</span>
    </>
  );

  const finalClassName = getClassName(variant, size, className);
  const internal = href.startsWith("/") || href.startsWith("#");
  const httpExternal = href.startsWith("http");

  if (internal) {
    return (
      <Link
        href={href}
        className={finalClassName}
        data-primary-cta={dataPrimaryCta ? "true" : undefined}
      >
        {content}
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={finalClassName}
      data-primary-cta={dataPrimaryCta ? "true" : undefined}
      {...(httpExternal ? getExternalLinkProps(href) : {})}
      {...rest}
    >
      {content}
    </a>
  );
}
