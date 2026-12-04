import Products from "../nopage/home/Products";
import CollectionJsonLd from "../nopage/components/CollectionJsonLd";

export const metadata = {
  title: "Kids Gold, Silver & Diamond Jewelry | Ruveri Jewel",
  description:
    "Explore adorable kids’ jewelry at Ruveri Jewel. Discover beautifully crafted gold, silver, and diamond rings, bracelets, earrings, and pendants designed especially for children. Safe, elegant designs with worldwide shipping.",
  keywords: [
    "kids jewelry",
    "kids gold jewelry",
    "kids silver jewelry",
    "kids diamond jewelry",
    "kids rings",
    "kids bracelets",
    "kids earrings",
    "kids pendants",
    "children jewelry",
    "Ruveri Jewel"
  ],

  openGraph: {
    title: "Beautiful Kids Jewelry Collection | Ruveri Jewel",
    description:
      "Shop charming gold, silver, and diamond jewelry for kids at Ruveri Jewel. Explore rings, earrings, bracelets, and pendants designed with love and elegance.",
    url: "https://ruverijewel.com/kidscollections",
    siteName: "Ruveri Jewel",
    images: [
      {
        url: "https://ruverijewel.com/logo1.png",
        width: 1200,
        height: 630,
        alt: "Kids Jewelry Collection by Ruveri Jewel",
      },
    ],
    locale: "en_US",
  },

  twitter: {
    card: "summary_large_image",
    title: "Kids Gold, Silver & Diamond Jewelry | Ruveri Jewel",
    description:
      "Discover adorable jewelry for kids at Ruveri Jewel. Shop elegant rings, earrings, bracelets, and pendants crafted for children.",
    images: ["https://ruverijewel.com/logo1.png"],
  },

  alternates: {
    canonical: "https://ruverijewel.com/kidscollections",
  },
};

export default function Home() {
  return (
    <>
      <CollectionJsonLd slug="kidscollections" title="Kids Collections" description={metadata.description} />
      <Products category="kidscollections" title="Kids Collections" />
    </>
  );
}