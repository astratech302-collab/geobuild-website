"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import { ExperimentMockStyles } from "@/components/agents/mockups/experiments";
import { KitStyles } from "@/components/agents/mockups/kit";
import { EXPERIMENTS_PRODUCT, EXPERIMENTS_SECTION, EXPERIMENTS_PATH } from "@/data/experiments";
import { track } from "@/lib/track";

const ExperimentsHeroMock = dynamic(() => import("@/components/agents/mockups/ExperimentsHero"));

/** Homepage section for Experimentation, with the prompt -> A/B test animation. */
export default function ExperimentSection() {
  return (
    <section id="experimentation" className="wrap" style={{ paddingTop: 96, paddingBottom: 96 }}>
      <Reveal>
        <div style={{ textAlign: "center", maxWidth: 760, margin: "0 auto 44px" }}>
          <Link
            href={EXPERIMENTS_PATH}
            className="eyebrow-link"
            onClick={() => track("link_clicked/experiments_eyebrow_home")}
          >
            {EXPERIMENTS_PRODUCT.name}
          </Link>
          <h2 style={{ fontSize: "clamp(30px, 4.2vw, 48px)", lineHeight: 1.12, marginTop: 18 }}>
            {EXPERIMENTS_SECTION.headline}
          </h2>
          <p style={{ fontSize: 17.5, color: "var(--ink-2)", lineHeight: 1.6, marginTop: 18 }}>
            {EXPERIMENTS_PRODUCT.desc}
          </p>
        </div>
      </Reveal>
      <Reveal delay={100}>
        <div style={{ maxWidth: 820, margin: "0 auto" }}>
          <ExperimentsHeroMock />
        </div>
      </Reveal>
      <KitStyles />
      <ExperimentMockStyles />
    </section>
  );
}
