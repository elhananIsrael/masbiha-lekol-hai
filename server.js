const express = require("express");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const app = express();
app.set("trust proxy", 1);

// Middleware
app.use(cors());
app.use(express.json({ limit: "100kb" }));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." },
});
app.use("/api", apiLimiter);

// Serve static files from the React app if built
app.use(express.static(path.join(__dirname, "client/build")));

// Schema & Model definition
const productSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  description: { type: String, default: "" },
  category: { type: String, trim: true, default: "" },
  image: { type: String, default: "" },
  rating: {
    rate: { type: Number, min: 0, max: 5, default: 0 },
    count: { type: Number, min: 0, default: 0 },
  },
  quantity: { type: Number, default: 0, min: 0 },
});

const Product = mongoose.model("Product", productSchema);

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const validateProductPayload = (body, { partial = false } = {}) => {
  const errors = [];
  const data = {};

  if (!partial || body.title !== undefined) {
    if (typeof body.title !== "string" || body.title.trim().length === 0) {
      errors.push("title must be a non-empty string");
    } else {
      data.title = body.title.trim();
    }
  }

  if (!partial || body.price !== undefined) {
    const numPrice = Number(body.price);
    if (body.price === "" || body.price === null || !Number.isFinite(numPrice) || numPrice < 0) {
      errors.push("price must be a non-negative number");
    } else {
      data.price = numPrice;
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== "string") {
      errors.push("description must be a string");
    } else {
      data.description = body.description;
    }
  }

  if (body.category !== undefined) {
    if (typeof body.category !== "string") {
      errors.push("category must be a string");
    } else {
      data.category = body.category.trim();
    }
  }

  if (body.image !== undefined) {
    if (typeof body.image !== "string") {
      errors.push("image must be a string");
    } else {
      data.image = body.image.trim();
    }
  }

  if (body.quantity !== undefined) {
    const numQuantity = Number(body.quantity);
    if (!Number.isFinite(numQuantity) || numQuantity < 0) {
      errors.push("quantity must be a non-negative number");
    } else {
      data.quantity = Math.floor(numQuantity);
    }
  }

  if (body.rating !== undefined) {
    if (typeof body.rating !== "object" || body.rating === null || Array.isArray(body.rating)) {
      errors.push("rating must be an object");
    } else {
      const ratingData = {};
      if (body.rating.rate !== undefined) {
        const rate = Number(body.rating.rate);
        if (!Number.isFinite(rate) || rate < 0 || rate > 5) {
          errors.push("rating.rate must be between 0 and 5");
        } else {
          ratingData.rate = rate;
        }
      }
      if (body.rating.count !== undefined) {
        const count = Number(body.rating.count);
        if (!Number.isFinite(count) || count < 0) {
          errors.push("rating.count must be a non-negative number");
        } else {
          ratingData.count = Math.floor(count);
        }
      }
      data.rating = ratingData;
    }
  }

  return { errors, data };
};

const fixImageUrl = (url) =>
  typeof url === "string"
    ? url.replace("https://fakestoreapi.com/img/", "https://m.media-amazon.com/images/I/")
    : url;

// Initializer: Seeds DB with products.json if empty, and updates legacy image URLs
const InitProducts = async () => {
  try {
    const count = await Product.countDocuments();
    console.log(`Products in database: ${count}`);

    if (count === 0) {
      console.log("Database is empty. Seeding products from local products.json...");
      const productsFilePath = path.join(__dirname, "products.json");

      if (fs.existsSync(productsFilePath)) {
        const rawData = fs.readFileSync(productsFilePath, "utf8");
        const productsList = JSON.parse(rawData);

        const preparedProducts = productsList.map((item) => ({
          title: item.title,
          price: item.price,
          description: item.description,
          category: item.category,
          image: fixImageUrl(item.image),
          rating: item.rating,
          quantity: item.quantity !== undefined ? item.quantity : 0,
        }));

        await Product.insertMany(preparedProducts);
        console.log(`Successfully seeded ${preparedProducts.length} products to database.`);
      } else {
        console.warn("products.json file not found, skipping seeding.");
      }
    } else {
      // Auto-migrate any existing records with blocked fakestoreapi image URLs
      const oldImages = await Product.find({ image: { $regex: "fakestoreapi.com/img" } });
      if (oldImages.length > 0) {
        console.log(`Migrating ${oldImages.length} products to working Amazon CDN image URLs...`);
        for (const prod of oldImages) {
          prod.image = fixImageUrl(prod.image);
          await prod.save();
        }
        console.log("Image migration completed successfully.");
      }
    }
  } catch (error) {
    console.error("Error during InitProducts:", error.message);
  }
};

// --- API Routes ---

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", dbReadyState: mongoose.connection.readyState });
});

// Get all products (with optional filtering)
app.get("/api/products", async (req, res) => {
  try {
    const {
      title,
      price,
      minPrice,
      maxPrice,
      description,
      category,
      image,
      rating,
      quantity,
    } = req.query;

    const query = {};
    const priceConditions = [];

    if (title) {
      query.title = { $regex: new RegExp(escapeRegex(title), "i") };
    }
    if (price !== undefined && price !== "") {
      const numPrice = Number(price);
      if (Number.isFinite(numPrice)) {
        priceConditions.push({ price: numPrice });
      }
    }
    if (minPrice !== undefined && minPrice !== "") {
      const numMin = Number(minPrice);
      if (Number.isFinite(numMin)) {
        priceConditions.push({ price: { $gte: numMin } });
      }
    }
    if (maxPrice !== undefined && maxPrice !== "") {
      const numMax = Number(maxPrice);
      if (Number.isFinite(numMax)) {
        priceConditions.push({ price: { $lte: numMax } });
      }
    }
    if (priceConditions.length === 1) {
      query.price = priceConditions[0].price;
    } else if (priceConditions.length > 1) {
      query.$and = priceConditions;
    }

    if (description) {
      query.description = { $regex: new RegExp(escapeRegex(description), "i") };
    }
    if (category) {
      query.category = { $regex: new RegExp(escapeRegex(category), "i") };
    }
    if (image) {
      query.image = String(image);
    }
    if (quantity !== undefined && quantity !== "") {
      const numQty = Number(quantity);
      if (Number.isFinite(numQty)) {
        query.quantity = numQty;
      }
    }

    if (rating) {
      try {
        const jsonRating = typeof rating === "string" ? JSON.parse(rating) : rating;
        if (jsonRating && typeof jsonRating === "object") {
          if (jsonRating.rate !== undefined) query["rating.rate"] = Number(jsonRating.rate);
          if (jsonRating.count !== undefined) query["rating.count"] = Number(jsonRating.count);
        }
      } catch (err) {
        console.warn("Invalid rating query param:", rating);
      }
    }

    const products = await Product.find(query);
    res.json(products);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get one product by id
app.get("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (err) {
    console.error(`Error fetching product ${req.params.id}:`, err);
    res.status(500).json({ error: err.message });
  }
});

// Add one product
app.post("/api/products", async (req, res) => {
  try {
    const { errors, data } = validateProductPayload(req.body, { partial: false });
    if (errors.length > 0) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const product = new Product({
      ...data,
      quantity: data.quantity !== undefined ? data.quantity : 0,
    });
    const savedProduct = await product.save();
    res.status(201).json(savedProduct);
  } catch (err) {
    console.error("Error creating product:", err);
    res.status(500).json({ error: err.message });
  }
});

// Update one product by id
app.put("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const { errors, data } = validateProductPayload(req.body, { partial: true });
    if (errors.length > 0) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const updateData = { ...data };
    if (data.rating) {
      delete updateData.rating;
      if (data.rating.rate !== undefined) updateData["rating.rate"] = data.rating.rate;
      if (data.rating.count !== undefined) updateData["rating.count"] = data.rating.count;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(updatedProduct);
  } catch (err) {
    console.error(`Error updating product ${req.params.id}:`, err);
    res.status(500).json({ error: err.message });
  }
});

// Delete one product by id
app.delete("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }
    const deletedProduct = await Product.findByIdAndDelete(id);

    if (!deletedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    console.log(`Product with id:${id} deleted`);
    res.json(deletedProduct);
  } catch (err) {
    console.error(`Error deleting product ${req.params.id}:`, err);
    res.status(500).json({ error: err.message });
  }
});

// Client fallback: Send React index.html if present
app.get("*", (req, res) => {
  const indexPath = path.join(__dirname, "client/build/index.html");
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(200).send("Masbiha Lekol Hai API Server is running.");
  }
});

const redactMongoUri = (text) => {
  if (typeof text !== "string") return text;
  return text.replace(/(mongodb(?:\+srv)?:\/\/)([^@\s/]+)@/gi, "$1<redacted>@");
};

const summarizeError = (err) => {
  if (!err) return null;
  if (typeof err !== "object") return redactMongoUri(String(err));
  const summary = {
    name: err.name,
    message: redactMongoUri(err.message),
  };
  if (err.code !== undefined) summary.code = err.code;
  if (err.syscall !== undefined) summary.syscall = err.syscall;
  if (err.hostname !== undefined) summary.hostname = err.hostname;
  return summary;
};

const formatMongoError = (err) => {
  const details = summarizeError(err) || { message: "Unknown MongoDB error" };
  if (err && err.cause !== undefined) {
    details.cause = summarizeError(err.cause);
  }
  const servers = err && err.reason && err.reason.servers;
  if (servers instanceof Map) {
    details.servers = {};
    for (const [address, desc] of servers.entries()) {
      details.servers[address] = {
        type: desc && desc.type,
        error: desc && desc.error ? summarizeError(desc.error) : null,
      };
    }
  } else if (servers && typeof servers === "object") {
    details.servers = {};
    for (const [address, desc] of Object.entries(servers)) {
      details.servers[address] = {
        type: desc && desc.type,
        error: desc && desc.error ? summarizeError(desc.error) : null,
      };
    }
  }
  return details;
};

const resolveMongoConfig = (env = process.env) => {
  const mongoUrl = env.MONGO_URL ? env.MONGO_URL.trim() : "";
  const dbUser = env.DB_USER ? env.DB_USER.trim() : "";
  const dbPass = env.DB_PASS || "";
  const dbHost = env.DB_HOST ? env.DB_HOST.trim() : "";
  const dbName = env.DB_NAME ? env.DB_NAME.trim() : "";
  const dbEntries = {
    DB_USER: dbUser,
    DB_PASS: dbPass,
    DB_HOST: dbHost,
    DB_NAME: dbName,
  };
  const presentDbKeys = Object.keys(dbEntries).filter((k) => Boolean(dbEntries[k]));
  const warnings = [];

  if (mongoUrl) {
    if (presentDbKeys.length > 0) {
      warnings.push(
        `Both MONGO_URL and ${presentDbKeys.join(", ")} are set; using MONGO_URL. Consider keeping a single source of truth.`
      );
    }
    return { url: mongoUrl, source: "MONGO_URL", warnings };
  }

  if (presentDbKeys.length > 0) {
    const missingDbKeys = Object.keys(dbEntries).filter((k) => !dbEntries[k]);
    if (missingDbKeys.length > 0) {
      throw new Error(
        `Incomplete MongoDB configuration: missing ${missingDbKeys.join(", ")}`
      );
    }
    if (/%[0-9A-Fa-f]{2}/.test(dbPass)) {
      warnings.push(
        "DB_PASS appears to contain a percent-encoded sequence (e.g. %40). Because encodeURIComponent is applied automatically, use the raw password in your environment variables."
      );
    }
    return {
      url: `mongodb+srv://${encodeURIComponent(dbUser)}:${encodeURIComponent(dbPass)}@${dbHost}/${dbName}?retryWrites=true&w=majority`,
      source: "DB_*",
      warnings,
    };
  }

  return {
    url: "mongodb://localhost:27017/masbiha_lekol_hay",
    source: "local_default",
    warnings,
  };
};

// Database connection and server bootstrap
const port = process.env.PORT || 5000;

if (require.main === module) {
  let mongoConfig;
  try {
    mongoConfig = resolveMongoConfig(process.env);
  } catch (err) {
    console.error("Invalid MongoDB configuration:", err.message);
    process.exit(1);
  }

  for (const warning of mongoConfig.warnings) {
    console.warn("MongoDB config warning:", warning);
  }
  console.log(`Connecting to MongoDB using source: ${mongoConfig.source}`);

  mongoose
    .connect(mongoConfig.url)
    .then(async () => {
      console.log("Connected successfully to MongoDB.");
      await InitProducts();
      app.listen(port, () => {
        console.log(`Server listening on port ${port}`);
      });
    })
    .catch((err) => {
      console.error(
        "Failed to connect to MongoDB:",
        JSON.stringify(formatMongoError(err), null, 2)
      );
      process.exit(1);
    });
}

module.exports = {
  app,
  Product,
  escapeRegex,
  validateProductPayload,
  resolveMongoConfig,
  formatMongoError,
  redactMongoUri,
};
