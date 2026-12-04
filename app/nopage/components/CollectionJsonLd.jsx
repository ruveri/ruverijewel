import { buildCollectionJsonLd } from "../../lib/seo";

export default function CollectionJsonLd({ slug, title, description }) {
  const jsonLd = buildCollectionJsonLd({ slug, title, description });
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
