import "dotenv/config";
import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { Op } from "sequelize";
import { Category, Product, ProductVariant, sequelize } from "./models/index.js";
import ProductService from "./modules/products/products.services.js";
import { PRODUCT_UPLOAD_DIR } from "./middlewares/upload.middleware.js";

const TARGET_PRODUCTS_PER_CATEGORY = 10;

const catalog = [
  {
    slug: "men-clothing",
    code: "MC",
    label: "Men Clothing",
    photoIds: [
      "1521572163474-6864f9cf17ab",
      "1523381210434-271e8be1f52b",
      "1434389677669-e08b4cac3105",
      "1509631179647-0177331693ae",
      "1525507119028-ed4c629a60a3",
      "1551028719-00167b16eac5",
      "1490481651871-ab68de25d43d",
      "1512436991641-6745cdb1723f",
      "1529139574466-a303027c1d8b",
      "1551232864-3f0890e580d9",
    ],
    sizes: ["S", "M", "L"],
    products: [
      { name: "Everyday Cotton Crew Tee", kind: "tee", color: "Ocean blue", shade: "#3d7891", accent: "#d8edf0", price: 3200 },
      { name: "Oxford Button-Down Shirt", kind: "shirt", color: "Soft sage", shade: "#78917c", accent: "#e5e9d8", price: 5900 },
      { name: "Heritage Knit Crewneck", kind: "sweater", color: "Warm rust", shade: "#ad624a", accent: "#f0d7c6", price: 6800 },
      { name: "Essential Zip Hoodie", kind: "hoodie", color: "Graphite", shade: "#4b5360", accent: "#cfd4db", price: 7200 },
      { name: "Utility Overshirt", kind: "shirt", color: "Olive", shade: "#737b4c", accent: "#e3dcb9", price: 7900 },
      { name: "Classic Denim Jacket", kind: "jacket", color: "Indigo", shade: "#45668e", accent: "#d5e0ed", price: 9800 },
      { name: "Straight-Fit Denim Jeans", kind: "trousers", color: "Deep denim", shade: "#405d83", accent: "#cfdae9", price: 7600 },
      { name: "Tailored Chino Trousers", kind: "trousers", color: "Sand", shade: "#b59a6b", accent: "#f0e4cf", price: 6900 },
      { name: "Lightweight Bomber Jacket", kind: "jacket", color: "Forest", shade: "#446858", accent: "#d4e4d7", price: 11500 },
      { name: "Relaxed Weekend Polo", kind: "polo", color: "Berry", shade: "#94576d", accent: "#f0dce5", price: 4800 },
    ],
  },
  {
    slug: "men-shoes",
    code: "MS",
    label: "Men Shoes",
    photoIds: [
      "1614252235316-8c857d38b5f4",
      "1549298916-b41d501d3772",
      "1552346154-21d32810aba3",
      "1600185365483-26d7a4cc7519",
      "1525966222134-fcfa99b8ae77",
      "1608231387042-66d1773070a5",
      "1460353581641-37baddab0fa2",
      "1542291026-7eec264c27ff",
      "1511556820780-d912e42b4980",
      "1600269452121-4f2416e55c28",
    ],
    sizes: ["40", "41", "42"],
    products: [
      { name: "Courtline Leather Sneakers", kind: "sneaker", color: "Cloud white", shade: "#e8e4dc", accent: "#54768c", price: 8900 },
      { name: "Trailway Running Shoes", kind: "runner", color: "Cobalt", shade: "#3f6fa5", accent: "#f0a94e", price: 10500 },
      { name: "Urban Suede Loafers", kind: "loafer", color: "Cocoa", shade: "#8a604d", accent: "#e5cba7", price: 9200 },
      { name: "Ridge Chelsea Boots", kind: "boot", color: "Chestnut", shade: "#86593f", accent: "#d7b58b", price: 14200 },
      { name: "Everyday Canvas Slip-Ons", kind: "slipon", color: "Slate", shade: "#64717d", accent: "#d5dfe2", price: 6200 },
      { name: "Summit Hiker Boots", kind: "boot", color: "Moss", shade: "#66724d", accent: "#d2c49a", price: 15800 },
      { name: "Minimal Low-Top Trainers", kind: "sneaker", color: "Stone", shade: "#9b9589", accent: "#e9e4d9", price: 7800 },
      { name: "Classic Derby Shoes", kind: "formal", color: "Espresso", shade: "#4c3b38", accent: "#c5a17d", price: 12800 },
      { name: "Summer Cross-Strap Sandals", kind: "sandal", color: "Desert tan", shade: "#b28a5d", accent: "#ead4ad", price: 5400 },
      { name: "Retro Court Sneakers", kind: "sneaker", color: "Pine", shade: "#4d7563", accent: "#e6ede1", price: 9500 },
    ],
  },
  {
    slug: "women-clothing",
    code: "WC",
    label: "Women Clothing",
    photoIds: [
      "1539109136881-3be0616acf4b",
      "1515886657613-9f3515b0c78f",
      "1503342217505-b0a15ec3261c",
      "1490481651871-ab68de25d43d",
      "1485968579580-b6d095142e6e",
      "1485230895905-ec40ba36b9bc",
      "1529139574466-a303027c1d8b",
      "1512436991641-6745cdb1723f",
      "1551488831-00ddcb6c6bd3",
      "1509631179647-0177331693ae",
    ],
    sizes: ["S", "M", "L"],
    products: [
      { name: "Studio Wrap Midi Dress", kind: "dress", color: "Terracotta", shade: "#b86652", accent: "#f1d8c8", price: 8400 },
      { name: "Soft Drape Blouse", kind: "blouse", color: "Lavender", shade: "#887da5", accent: "#e6def0", price: 5200 },
      { name: "Ribbed Everyday Tank", kind: "tee", color: "Saffron", shade: "#c0913e", accent: "#f2e7c7", price: 2900 },
      { name: "Cropped Knit Cardigan", kind: "sweater", color: "Rosewood", shade: "#a86672", accent: "#f2dfe0", price: 6800 },
      { name: "Tailored Wide-Leg Trousers", kind: "trousers", color: "Midnight", shade: "#4e566e", accent: "#d9dce6", price: 7200 },
      { name: "High-Rise Straight Jeans", kind: "trousers", color: "Vintage blue", shade: "#6485a6", accent: "#dce6ef", price: 6500 },
      { name: "Weekend Knit Sweater", kind: "sweater", color: "Seafoam", shade: "#6d9a8d", accent: "#deeee7", price: 7100 },
      { name: "Lightweight Trench Coat", kind: "coat", color: "Oat", shade: "#b4a07c", accent: "#eee5d3", price: 13800 },
      { name: "Pleated Midi Skirt", kind: "skirt", color: "Plum", shade: "#795c7b", accent: "#e8d9e8", price: 5600 },
      { name: "Relaxed Poplin Shirt", kind: "shirt", color: "Sky", shade: "#6e9db5", accent: "#dcecf2", price: 4900 },
    ],
  },
  {
    slug: "women-shoes",
    code: "WS",
    label: "Women Shoes",
    photoIds: [
      "1543163521-1bf539c55dd2",
      "1551488831-00ddcb6c6bd3",
      "1490114538077-0a7f8cb49891",
      "1560343090-f0409e92791a",
      "1549298916-b41d501d3772",
      "1552346154-21d32810aba3",
      "1600185365483-26d7a4cc7519",
      "1551107696-a4b0c5a0d9a2",
      "1600269452121-4f2416e55c28",
      "1525966222134-fcfa99b8ae77",
    ],
    sizes: ["36", "37", "38"],
    products: [
      { name: "Classic Block-Heel Pumps", kind: "heel", color: "Rose", shade: "#ba7181", accent: "#f4dce1", price: 8900 },
      { name: "Everyday Ballet Flats", kind: "flat", color: "Ballet pink", shade: "#d18b98", accent: "#f5e1e3", price: 5900 },
      { name: "City Low-Top Sneakers", kind: "sneaker", color: "Lilac", shade: "#8c82ad", accent: "#e8e0f2", price: 7600 },
      { name: "Strappy Summer Sandals", kind: "sandal", color: "Honey", shade: "#b58b50", accent: "#f0dfb8", price: 5300 },
      { name: "Sleek Chelsea Boots", kind: "boot", color: "Mahogany", shade: "#785247", accent: "#dfc3a9", price: 11900 },
      { name: "Soft Suede Loafers", kind: "loafer", color: "Mauve", shade: "#987b83", accent: "#eadde0", price: 7200 },
      { name: "Minimal Slide Sandals", kind: "sandal", color: "Sage", shade: "#84917b", accent: "#e2e8d7", price: 4200 },
      { name: "Cushioned Running Shoes", kind: "runner", color: "Coral", shade: "#d57564", accent: "#f4e0d1", price: 9800 },
      { name: "Pointed-Toe Slingbacks", kind: "heel", color: "Deep teal", shade: "#367b7c", accent: "#d6ece6", price: 10200 },
      { name: "Cozy Ankle Boots", kind: "boot", color: "Caramel", shade: "#aa7850", accent: "#f0dfc5", price: 10900 },
    ],
  },
  {
    slug: "kids-clothing",
    code: "KC",
    label: "Kids Clothing",
    photoIds: [
      "1503454537195-1dcabb73ffb9",
      "1516627145497-ae6968895b74",
      "1519238263530-99bdd11df2ea",
      "1503919005314-30d93d07d823",
      "1521572163474-6864f9cf17ab",
      "1523381210434-271e8be1f52b",
      "1490481651871-ab68de25d43d",
      "1512436991641-6745cdb1723f",
      "1483985988355-763728e1935b",
      "1525507119028-ed4c629a60a3",
    ],
    sizes: ["4-6Y", "7-8Y", "9-10Y"],
    products: [
      { name: "Playday Cotton Tee", kind: "tee", color: "Ocean", shade: "#4d91a3", accent: "#d9eef0", price: 2400 },
      { name: "Cozy Zip Hoodie", kind: "hoodie", color: "Mango", shade: "#d58b46", accent: "#f5e6bf", price: 3900 },
      { name: "Mini Utility Jacket", kind: "jacket", color: "Leaf", shade: "#728b55", accent: "#e2e9ce", price: 5200 },
      { name: "Soft Cotton Leggings", kind: "trousers", color: "Berry", shade: "#ad607c", accent: "#f1dce5", price: 2200 },
      { name: "Everyday Denim Overalls", kind: "overalls", color: "Denim", shade: "#557da1", accent: "#dce8f1", price: 4600 },
      { name: "Cloud Knit Sweater", kind: "sweater", color: "Lilac", shade: "#9486b2", accent: "#e9e1f1", price: 4100 },
      { name: "Weekend Jogger Set", kind: "hoodie", color: "Coral", shade: "#d97867", accent: "#f4e0d2", price: 4800 },
      { name: "Twirl Pocket Dress", kind: "dress", color: "Lemon", shade: "#c5a246", accent: "#f4edc9", price: 4300 },
      { name: "Classic Crewneck Sweatshirt", kind: "sweater", color: "Sky blue", shade: "#6595b6", accent: "#dfebf3", price: 3500 },
      { name: "Adventure Cargo Shorts", kind: "shorts", color: "Cypress", shade: "#75835c", accent: "#e4e6d0", price: 2900 },
    ],
  },
  {
    slug: "kids-shoes",
    code: "KS",
    label: "Kids Shoes",
    photoIds: [
      "1552346154-21d32810aba3",
      "1549298916-b41d501d3772",
      "1600185365483-26d7a4cc7519",
      "1525966222134-fcfa99b8ae77",
      "1511556820780-d912e42b4980",
      "1460353581641-37baddab0fa2",
      "1608231387042-66d1773070a5",
      "1600269452121-4f2416e55c28",
      "1614252235316-8c857d38b5f4",
      "1551107696-a4b0c5a0d9a2",
    ],
    sizes: ["28", "30", "32"],
    products: [
      { name: "Little Explorer Sneakers", kind: "sneaker", color: "Blueberry", shade: "#557ab3", accent: "#f0b955", price: 4200 },
      { name: "Playtime Canvas Trainers", kind: "slipon", color: "Poppy", shade: "#c95d59", accent: "#f4e1c9", price: 3500 },
      { name: "Schoolday Mary Janes", kind: "maryjane", color: "Berry", shade: "#8f536b", accent: "#eedce2", price: 3900 },
      { name: "Mini Trail Boots", kind: "boot", color: "Pine", shade: "#68764e", accent: "#e0d2a8", price: 5600 },
      { name: "Easy-On Hook-and-Loop Sneakers", kind: "sneaker", color: "Aqua", shade: "#4d9a9c", accent: "#f2c65e", price: 4100 },
      { name: "Sunny-Day Sandals", kind: "sandal", color: "Tangerine", shade: "#d47b42", accent: "#f3e1b5", price: 2800 },
      { name: "Cozy Fleece-Lined Boots", kind: "boot", color: "Cocoa", shade: "#8b6656", accent: "#e9d6c1", price: 4900 },
      { name: "First-Step Soft Shoes", kind: "softshoe", color: "Blush", shade: "#d08c91", accent: "#f5e4df", price: 2600 },
      { name: "Lightweight Sports Runners", kind: "runner", color: "Lime", shade: "#84954d", accent: "#f0e9ad", price: 4400 },
      { name: "Weekend Slip-On Shoes", kind: "slipon", color: "Denim blue", shade: "#5c7e9f", accent: "#e5e6d9", price: 3300 },
    ],
  },
];

async function writeProductImage(photoId) {
  const filename = `${randomUUID()}.jpg`;
  const filePath = path.join(PRODUCT_UPLOAD_DIR, filename);
  const response = await fetch(
    `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=1200&h=1500&q=85`,
    { signal: AbortSignal.timeout(30000) }
  );
  if (!response.ok) {
    throw new Error(`Could not download Unsplash photo ${photoId}: ${response.status}`);
  }
  if (!response.headers.get("content-type")?.startsWith("image/")) {
    throw new Error(`Unsplash photo ${photoId} did not return an image`);
  }

  const image = Buffer.from(await response.arrayBuffer());
  if (image.length > 20 * 1024 * 1024) {
    throw new Error(`Unsplash photo ${photoId} exceeds the 20 MB upload limit`);
  }

  await sharp(image)
    .resize(1200, 1500, { fit: "cover", position: "attention" })
    .jpeg({ quality: 85 })
    .toFile(filePath);

  return {
    filePath,
    url: `/uploads/products/${filename}`,
  };
}

async function runSeed() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set");
  }

  let databaseHost;
  try {
    databaseHost = new URL(databaseUrl).hostname;
  } catch {
    throw new Error("DATABASE_URL must be a valid PostgreSQL URL");
  }

  if (!["localhost", "127.0.0.1", "::1"].includes(databaseHost)) {
    throw new Error(
      "Refusing to seed a non-local database. Point DATABASE_URL to localhost first."
    );
  }

  await sequelize.authenticate();

  for (const categorySeed of catalog) {
    if (
      categorySeed.photoIds.length !== categorySeed.products.length ||
      new Set(categorySeed.photoIds).size !== categorySeed.photoIds.length
    ) {
      throw new Error(
        `Each product in "${categorySeed.slug}" needs its own photo ID`
      );
    }

    const category = await Category.findOne({
      where: { slug: categorySeed.slug, isActive: true },
    });
    if (!category || !category.parentId) {
      throw new Error(`Active leaf category "${categorySeed.slug}" was not found`);
    }

    let activeCount = await Product.count({
      where: { categoryId: category.id, isActive: true },
    });
    let added = 0;
    let replacedImages = 0;

    for (const [index, product] of categorySeed.products.entries()) {
      const skuBase = `SAMPLE-${categorySeed.code}-${String(index + 1).padStart(2, "0")}`;
      const sampleVariant = await ProductVariant.findOne({
        where: { sku: { [Op.like]: `${skuBase}-%` } },
      });

      if (sampleVariant) {
        const existingProduct = await Product.findByPk(sampleVariant.productId);
        if (!existingProduct) {
          throw new Error(`Sample product for SKU "${skuBase}" was not found`);
        }

        const oldUpload = existingProduct.upload?.[0];
        if (typeof oldUpload === "string" && oldUpload.endsWith(".png")) {
          const media = await writeProductImage(categorySeed.photoIds[index]);
          try {
            await existingProduct.update({ upload: [media.url] });
          } catch (error) {
            await unlink(media.filePath);
            throw error;
          }

          await unlink(path.join(PRODUCT_UPLOAD_DIR, path.basename(oldUpload)))
            .catch((error) => {
              if (error.code !== "ENOENT") throw error;
            });
          replacedImages += 1;
        }
        continue;
      }

      if (activeCount >= TARGET_PRODUCTS_PER_CATEGORY) continue;

      const media = await writeProductImage(categorySeed.photoIds[index]);
      const variants = categorySeed.sizes.map((size, sizeIndex) => ({
        sku: `${skuBase}-${size.replaceAll("-", "")}`,
        price: product.price,
        stock: 8 + sizeIndex * 3,
        variantAttributes: {
          Size: size,
          Color: product.color,
        },
      }));

      try {
        await ProductService.createProduct({
          name: product.name,
          categoryId: category.id,
          description: `${product.name} is designed for comfortable everyday wear, with a versatile silhouette that is easy to style. Choose a size and color from the available options.`,
          upload: [media.url],
          variants,
        });
      } catch (error) {
        await unlink(media.filePath);
        throw error;
      }

      activeCount += 1;
      added += 1;
    }

    activeCount = await Product.count({
      where: { categoryId: category.id, isActive: true },
    });
    if (activeCount < TARGET_PRODUCTS_PER_CATEGORY) {
      throw new Error(
        `Could not reach ${TARGET_PRODUCTS_PER_CATEGORY} active products in "${categorySeed.slug}"`
      );
    }

    console.log(
      `${categorySeed.slug}: added ${added}, replaced ${replacedImages} images; ${activeCount} active products total`
    );
  }
}

try {
  await runSeed();
  console.log("Product catalog seeding complete.");
} catch (error) {
  console.error(
    "Product catalog seeding failed:",
    error
  );
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
