
import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "../models/Product.js";

dotenv.config();

const slugify = (value = "") =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const updateProductSlugs = async () => {
  try {
    const mongoUri =
      process.env.MONGO_URI || process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error("MongoDB URI is missing in .env file.");
    }

    await mongoose.connect(mongoUri);

    console.log("MongoDB connected.");

    const products = await Product.find()
      .select("_id name")
      .sort({ createdAt: 1 });

    console.log(`Found ${products.length} products.`);

    // First assign temporary unique slugs
    for (const product of products) {
      await Product.collection.updateOne(
        { _id: product._id },
        {
          $set: {
            slug: `temp-${product._id}`
          }
        }
      );
    }

    // Then assign final product-name slugs
    const usedSlugs = new Set();

    for (const product of products) {
      const baseSlug = slugify(product.name) || "product";

      let slug = baseSlug;
      let counter = 1;

      while (usedSlugs.has(slug)) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      usedSlugs.add(slug);

      await Product.collection.updateOne(
        { _id: product._id },
        {
          $set: { slug }
        }
      );

      console.log(`${product.name} => ${slug}`);
    }

    console.log("All product slugs updated successfully.");
  } catch (error) {
    console.error("Slug migration error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

updateProductSlugs();
