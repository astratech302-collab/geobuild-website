import DetailPage from "@/components/sections/DetailPage";
import AgentFeatureShowcase, { AgentHeroMedia } from "@/components/agents/AgentFeatureShowcase";
import FAQ from "@/components/sections/FAQ";
import JsonLd from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/metadata";
import { serviceSchema, breadcrumbSchema, faqPageSchema } from "@/lib/schema";
import { EXPERIMENTS_PRODUCT, EXPERIMENTS_FAQS, EXPERIMENTS_PATH } from "@/data/experiments";

export const metadata = pageMetadata({
  title: EXPERIMENTS_PRODUCT.metaTitle,
  description: EXPERIMENTS_PRODUCT.metaDescription,
  path: EXPERIMENTS_PATH,
});

export default function ExperimentsPage() {
  return (
    <>
      <JsonLd
        schema={[
          serviceSchema({
            name: EXPERIMENTS_PRODUCT.name,
            description: EXPERIMENTS_PRODUCT.metaDescription,
            path: EXPERIMENTS_PATH,
            serviceType: "A/B testing and website experimentation",
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: EXPERIMENTS_PRODUCT.name, path: EXPERIMENTS_PATH },
          ]),
          faqPageSchema(EXPERIMENTS_FAQS),
        ]}
      />
      <DetailPage
        kind="Product"
        data={EXPERIMENTS_PRODUCT}
        wideMedia
        heroMedia={<AgentHeroMedia slug={EXPERIMENTS_PRODUCT.slug} />}
        showcase={<AgentFeatureShowcase agent={EXPERIMENTS_PRODUCT} />}
      />
      <div style={{ marginTop: 72 }}>
        <FAQ faqs={EXPERIMENTS_FAQS} />
      </div>
    </>
  );
}
