export const SITE_URL = "https://ruverijewel.com";

export const CATEGORY_LABELS = {
  rings: "Rings",
  bangles: "Bangles",
  bracelets: "Bracelets",
  earrings: "Earrings",
  necklace: "Necklaces",
  pendents: "Pendants",
  mencollections: "Men Collection",
  kidscollections: "Kids Collection",
  spiritual: "Spiritual Jewelry",
};

const GOLD_MAP = { "24K": 1, "22K": 0.916, "20K": 0.833, "18K": 0.78, "14K": 0.615, "9K": 0.415 };
const SILVER_MAP = { "999 Silver": 1, "950 Silver": 0.95, "925 Silver": 0.925, "900 Silver": 0.9, "800 Silver": 0.8 };

export function calcProductPriceINR(product) {
  if (!product) return 0;
  if (product.metal === "silver") return Number(product.metalPrice) || 0;
  const netWeight = Number(product.netWeight) || 0;
  const metalPrice = Number(product.metalPrice) || 0;
  const makingCharges = Number(product.makingCharges) || 0;
  const diamondPrice = Number(product.diamondPrice) || 0;
  const purityMultiplier =
    product.metal === "gold"
      ? GOLD_MAP[product.purity] || 1
      : SILVER_MAP[product.purity] || 1;
  return Math.ceil(netWeight * metalPrice * purityMultiplier + makingCharges + diamondPrice);
}

export function buildCollectionJsonLd({ slug, title, description }) {
  const url = `${SITE_URL}/${slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#collection`,
        name: title,
        description,
        url,
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: title, item: url },
        ],
      },
    ],
  };
}
