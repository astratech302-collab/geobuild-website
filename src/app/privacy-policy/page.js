import LegalPage from "@/components/sections/LegalPage";
import JsonLd from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/metadata";
import { webPageSchema, breadcrumbSchema } from "@/lib/schema";
import { PRIVACY } from "@/data/legal";

export const metadata = pageMetadata({
  title: PRIVACY.title,
  description: PRIVACY.description,
  path: PRIVACY.path,
});

export default function PRIVACYPage() {
  return (
    <>
      <JsonLd
        schema={[
          webPageSchema({ name: PRIVACY.title, description: PRIVACY.description, path: PRIVACY.path }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: PRIVACY.heading, path: PRIVACY.path },
          ]),
        ]}
      />
      <LegalPage doc={PRIVACY} />
    </>
  );
}
