/** @type {import('next-sitemap').IConfig} */

module.exports = {
  siteUrl: "https://ruverijewel.com",
  generateRobotsTxt: true,
  changefreq: "weekly",
  priority: 0.7,
  sitemapSize: 7000,
  exclude: [
    "/cart",
    "/checkout",
    "/my-orders",
    "/wishlist",
    "/thank-you",
    "/search",
    "/search/*",
    "/api/*",
    "/chains",
  ],
  robotsTxtOptions: {
    policies: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/cart",
          "/checkout",
          "/my-orders",
          "/wishlist",
          "/thank-you",
          "/search",
          "/api/",
        ],
      },
    ],
  },
  additionalPaths: async () => {
    const paths = [];
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) return paths;

    try {
      const mongoose = require("mongoose");
      if (mongoose.connection.readyState === 0) {
        await mongoose.connect(mongoUri);
      }
      const db = mongoose.connection.db;
      const products = await db
        .collection("products")
        .find({ status: "live" }, { projection: { _id: 1, updatedAt: 1 } })
        .toArray();

      for (const product of products) {
        paths.push({
          loc: `/products/${product._id.toString()}`,
          changefreq: "weekly",
          priority: 0.8,
          lastmod: product.updatedAt
            ? new Date(product.updatedAt).toISOString()
            : new Date().toISOString(),
        });
      }
    } catch (err) {
      console.warn("next-sitemap: could not fetch dynamic product paths:", err.message);
    } finally {
      try {
        const mongoose = require("mongoose");
        if (mongoose.connection.readyState !== 0) {
          await mongoose.disconnect();
        }
      } catch {}
    }

    return paths;
  },
};
