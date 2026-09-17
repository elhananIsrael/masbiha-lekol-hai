const express = require("express");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the React app if built
app.use(express.static(path.join(__dirname, "client/build")));

// Schema & Model definition
const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  price: { type: Number, required: true },
  description: String,
  category: String,
  image: String,
  rating: {
    rate: Number,
    count: Number,
  },
  quantity: { type: Number, default: 0 },
});

const Product = mongoose.model("Product", productSchema);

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

    let query = {};

    if (title) {
      query.title = { $regex: new RegExp(title, "i") };
    }
    if (price && !(minPrice && maxPrice)) {
      query.price = Number(price);
    }
    if (minPrice && maxPrice && !price) {
      query.price = { $gt: Number(minPrice), $lt: Number(maxPrice) };
    }
    if (minPrice && maxPrice && price) {
      query.$and = [
        { price: Number(price) },
        { price: { $gt: Number(minPrice), $lt: Number(maxPrice) } },
      ];
    }
    if (description) {
      query.description = { $regex: new RegExp(description, "i") };
    }
    if (category) {
      query.category = { $regex: new RegExp(category, "i") };
    }
    if (image) {
      query.image = image;
    }
    if (quantity !== undefined) {
      query.quantity = Number(quantity);
    }

    if (rating) {
      try {
        const jsonRating = typeof rating === "string" ? JSON.parse(rating) : rating;
        if (jsonRating.rate !== undefined) query["rating.rate"] = jsonRating.rate;
        if (jsonRating.count !== undefined) query["rating.count"] = jsonRating.count;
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
    const { title, price, description, category, image, rating, quantity } = req.body;
    const product = new Product({
      title,
      price,
      description,
      category,
      image,
      rating,
      quantity: quantity !== undefined ? quantity : 0,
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
    const { title, price, description, category, image, rating, quantity } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (price !== undefined) updateData.price = price;
    if (description !== undefined) updateData.description = description;
    if (category !== undefined) updateData.category = category;
    if (image !== undefined) updateData.image = image;
    if (rating !== undefined) updateData.rating = rating;
    if (quantity !== undefined) updateData.quantity = quantity;

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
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

// Database connection and server bootstrap
const { DB_USER, DB_PASS, DB_HOST, DB_NAME, MONGO_URL, PORT } = process.env;

const mongo_url =
  MONGO_URL ||
  (DB_USER && DB_PASS && DB_HOST && DB_NAME
    ? `mongodb+srv://${DB_USER}:${DB_PASS}@${DB_HOST}/${DB_NAME}?retryWrites=true&w=majority`
    : "mongodb://localhost:27017/masbiha_lekol_hay");

const port = PORT || 5000;

mongoose
  .connect(mongo_url)
  .then(async () => {
    console.log("Connected successfully to MongoDB.");
    await InitProducts();
    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err.message);
  });
