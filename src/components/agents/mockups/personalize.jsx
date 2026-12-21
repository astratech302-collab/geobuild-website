import Image from "next/image";
import { MockStage } from "./kit";
import { TopHead, Chip } from "./dash";
import { AdLandingMockStyles } from "./adlanding";
import { NEEDS, PRODUCTS, TAG_LABELS } from "@/data/onsite";
import { sortForNeed, matchedTags } from "@/lib/collectionSort";

/**
 * Storefront mockups (1:1 sort -> A/B test), built from the shared dash kit.
 * The store, shopper and numbers are fictional.
 */

/* Sort the collection for this session */
function SessionSortMock() {
  const need = NEEDS[0];
  const top = sortForNeed(PRODUCTS, need).slice(0, 4);
  return (
    <MockStage>
      <div className="dash-card">
        <TopHead title="Backpacks" meta="Sorted for this shopper" right={<Chip tone="green">● In session</Chip>} />
        <div className="dash-table">
          {top.map((p, i) => (
            <div className="dash-tr hp-sort" key={p.id}>
              <span className="dash-td-muted">{i + 1}</span>
              <Image src={p.image} alt={p.name} width={36} height={45} sizes="36px" />
              <span className="dash-td-title">{p.name}</span>
              <Chip tone="orange">{TAG_LABELS[matchedTags(p, need)[0]]}</Chip>
            </div>
          ))}
        </div>
      </div>
      <div className="dash-float" style={{ right: -14, bottom: -16, width: 190 }}>
        <span className="dash-eyebrow">This shopper</span>
        <p style={{ fontSize: 12, color: "var(--d-text2)", marginTop: 6 }}>{need.signal}</p>
      </div>
    </MockStage>
  );
}

/* A/B test: original against a new version */
function ExperimentMock() {
  const versions = [
    { name: "Original", desc: "Your current page: “Add to cart”, no review bar", share: "50% of traffic", rate: "3.1%" },
    { name: "Version B", desc: "Review bar at the top, button says “Add to bag”", share: "50% of traffic", rate: "3.6%", won: true },
  ];
  return (
    <MockStage>
      <div className="dash-card">
        <TopHead title="Product page test" meta="yourstore.com · Metro Slim" right={<Chip tone="green">● Running</Chip>} />
        <div className="dash-table">
          {versions.map((v) => (
            <div className="dash-tr hp-test" key={v.name}>
              <span>
                <span className="dash-td-title">{v.name}</span>
                <span className="dash-td-muted hp-desc">{v.desc}</span>
              </span>
              <span className="dash-td-muted">{v.share}</span>
              <span className="dash-td-title">{v.rate}</span>
              {v.won ? <Chip tone="orange">Winner</Chip> : <span />}
            </div>
          ))}
        </div>
        <p className="hp-next">Next step: keep Version B for every shopper.</p>
      </div>
    </MockStage>
  );
}

export function HyperMockStyles() {
  return (
    <>
      <AdLandingMockStyles />
      <style>{`
        .hp-test { grid-template-columns: minmax(0, 1fr) auto auto 64px; }
        .hp-desc { display: block; margin-top: 3px; font-size: 11.5px; font-weight: 400; line-height: 1.4; }
        .hp-next { font-size: 12px; color: var(--d-text2); padding: 12px 14px; }
        .hp-sort { grid-template-columns: 14px 36px 1fr auto; }
        .hp-sort img { width: 36px; height: 45px; object-fit: cover; border-radius: 6px; }
      `}</style>
    </>
  );
}

export { SessionSortMock, ExperimentMock };
