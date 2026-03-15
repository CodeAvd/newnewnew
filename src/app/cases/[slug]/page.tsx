import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/portfolio/breadcrumbs";
import { InverseSection } from "@/components/portfolio/inverse-section";
import { ParallaxMedia } from "@/components/portfolio/parallax-media";
import { PillCta } from "@/components/portfolio/pill-cta";
import { Reveal } from "@/components/portfolio/reveal";
import { SkipLink } from "@/components/portfolio/skip-link";
import { ThemeToggle } from "@/components/portfolio/theme-toggle";
import {
  getAdjacentCaseStudies,
  getCaseStudy,
  siteContent,
} from "@/content/site-content";
import { absoluteUrl } from "@/lib/site-url";
import { getExternalLinkProps } from "@/lib/url-utils";

import styles from "./page.module.css";

type CasePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return siteContent.caseStudies.map((caseStudy) => ({
    slug: caseStudy.slug,
  }));
}

export async function generateMetadata({
  params,
}: CasePageProps): Promise<Metadata> {
  const { slug } = await params;
  const caseStudy = getCaseStudy(slug);

  if (!caseStudy) {
    return {
      title: "Case study not found",
    };
  }

  return {
    title: caseStudy.title,
    description: caseStudy.summary,
    alternates: {
      canonical: `/cases/${caseStudy.slug}`,
    },
    openGraph: {
      title: `${caseStudy.title} | ${siteContent.meta.name}`,
      description: caseStudy.summary,
      url: absoluteUrl(`/cases/${caseStudy.slug}`),
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${caseStudy.title} | ${siteContent.meta.name}`,
      description: caseStudy.summary,
    },
  };
}

export default async function CaseStudyPage({ params }: CasePageProps) {
  const { slug } = await params;
  const caseStudy = getCaseStudy(slug);

  if (!caseStudy) {
    notFound();
  }

  const adjacent = getAdjacentCaseStudies(slug);

  return (
    <>
      <SkipLink />
      <main
        id="main-content"
        tabIndex={-1}
        className={styles.page}
        data-case-page
      >
        <div className={styles.navBar}>
          <div className={styles.navLeft}>
            <Link className={styles.backLink} href="/#cases">
              Back to portfolio
            </Link>
            <Breadcrumbs
              className={styles.breadcrumbs}
              items={[
                { label: "Home", href: "/" },
                { label: "Cases", href: "/#cases" },
                { label: caseStudy.title },
              ]}
            />
          </div>

          <div className={styles.navRight}>
            <Link className={styles.resumeLink} href="/resume">
              Resume
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <section className={styles.hero}>
          <Reveal className={styles.heroLead} variant="fade-up">
            <p className={styles.eyebrow}>
              ({caseStudy.number}) {caseStudy.eyebrow}
            </p>
            <h1 className={styles.heroTitle}>{caseStudy.title}</h1>
            <p className={styles.heroSummary}>{caseStudy.summary}</p>
            <p className={styles.heroOutcome}>{caseStudy.outcome}</p>

            {caseStudy.heroTreatment ? (
              <div className={styles.heroTreatment}>
                <span>{caseStudy.heroTreatment.label}</span>
                <p>{caseStudy.heroTreatment.note}</p>
              </div>
            ) : null}
          </Reveal>

          <Reveal className={styles.quickFacts} variant="fade-up" delay={0.08}>
            {caseStudy.quickFacts.map((fact) => (
              <article key={fact.label} className={styles.quickFact}>
                <span>{fact.label}</span>
                <strong>{fact.value}</strong>
              </article>
            ))}
          </Reveal>
        </section>

        <InverseSection className={styles.proofStage}>
          <div className={styles.proofGrid}>
            <Reveal className={styles.mediaColumn} variant="blur-to-crisp">
              <div className={styles.imageFrame}>
                <ParallaxMedia className={styles.imageFrame}>
                  <Image
                    src={caseStudy.previewImage}
                    alt={`${caseStudy.title} preview`}
                    fill
                    priority
                    sizes="(max-width: 960px) 100vw, 56vw"
                    className={styles.heroImage}
                  />
                </ParallaxMedia>
              </div>
            </Reveal>

            <Reveal
              className={styles.proofColumn}
              variant="fade-up"
              delay={0.08}
            >
              <aside className={styles.proofBox} data-case-proof-box>
                <p className={styles.sectionLabel}>Proof box</p>
                <p className={styles.recruiterRead}>
                  {caseStudy.recruiterRead}
                </p>

                <div className={styles.metricList}>
                  {caseStudy.metrics.map((metric) => (
                    <div key={metric.label} className={styles.metricItem}>
                      <span>{metric.value}</span>
                      <strong>{metric.label}</strong>
                      <small>{metric.note}</small>
                    </div>
                  ))}
                </div>

                <div className={styles.proofActions}>
                  <PillCta href="/resume" variant="primary">
                    Open resume
                  </PillCta>
                  <PillCta href="/#contact" variant="secondary">
                    Contact
                  </PillCta>
                </div>
              </aside>
            </Reveal>
          </div>
        </InverseSection>

        <section className={styles.storySection}>
          <Reveal className={styles.sectionHeading} variant="fade-up">
            <p className={styles.sectionLabel}>Narrative template</p>
            <h2 className={styles.sectionTitle}>
              Situation, intervention, proof, result, artifacts, next step.
            </h2>
          </Reveal>

          <div className={styles.storyGrid}>
            {caseStudy.sections.map((section, index) => (
              <Reveal
                key={section.title}
                className={styles.storyCard}
                variant="fade-up"
                delay={index * 0.04}
              >
                <article>
                  <p className={styles.sectionLabel}>{section.title}</p>
                  <ul className={styles.storyList}>
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            ))}

            <Reveal className={styles.storyCard} variant="fade-up" delay={0.14}>
              <article>
                <p className={styles.sectionLabel}>Artifacts</p>
                <div className={styles.artifactList}>
                  {caseStudy.artifacts.map((artifact) => (
                    <a
                      key={artifact.label}
                      className={styles.artifactLink}
                      href={artifact.href}
                      {...getExternalLinkProps(artifact.href)}
                    >
                      {artifact.label}
                    </a>
                  ))}
                </div>
              </article>
            </Reveal>
          </div>
        </section>

        <InverseSection className={styles.navigationFooter}>
          <Reveal className={styles.footerCard} variant="fade-up">
            <div>
              <p className={styles.sectionLabel}>Continue reading</p>
              <h2 className={styles.footerTitle}>
                Move through the appendix or return to the dossier.
              </h2>
            </div>

            <div className={styles.footerLinks}>
              {adjacent.previous ? (
                <Link
                  className={styles.footerLink}
                  href={`/cases/${adjacent.previous.slug}`}
                >
                  Previous: {adjacent.previous.title}
                </Link>
              ) : (
                <Link className={styles.footerLink} href="/">
                  Return to homepage
                </Link>
              )}

              {adjacent.next ? (
                <Link
                  className={styles.footerLink}
                  href={`/cases/${adjacent.next.slug}`}
                >
                  Next: {adjacent.next.title}
                </Link>
              ) : (
                <Link className={styles.footerLink} href="/resume">
                  Open resume dossier
                </Link>
              )}
            </div>
          </Reveal>
        </InverseSection>
      </main>
    </>
  );
}
