// server.js
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs-extra");
const multer = require("multer");
const mongoose = require("mongoose");

const app = express();
const PORT = process.env.PORT || 4000;

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || 
  "mongodb+srv://shreeHari:Pass%40123@cluster0.l3vedkh.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.error("MongoDB connection error:", err));

// Define Schemas
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  price: { type: Number, default: 0 },
  costPrice: { type: Number, default: 0 },
  quantity: { type: Number, default: 0 },
  supplier: { type: String, default: "" },
  lowStockThreshold: { type: Number, default: 0 },
  images: [{ path: String, filename: String }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});
const Product = mongoose.model("Product", productSchema);

const purchaseSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  quantity: { type: Number, required: true },
  supplier: { type: String, default: "" },
  date: { type: Date, default: Date.now },
});
const Purchase = mongoose.model("Purchase", purchaseSchema);

const saleSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  quantitySold: { type: Number, required: true },
  date: { type: Date, default: Date.now },
});
const Sale = mongoose.model("Sale", saleSchema);

const settingSchema = new mongoose.Schema({
  businessStartDate: { type: Date, default: null },
});
const Setting = mongoose.model("Setting", settingSchema);

const revenueSnapshotSchema = new mongoose.Schema({
  windowStart: Date,
  windowEnd: Date,
  revenue: Number,
  cost: Number,
  profit: Number,
  createdAt: { type: Date, default: Date.now },
});
const RevenueSnapshot = mongoose.model("RevenueSnapshot", revenueSnapshotSchema);

// Middleware
app.use(cors({ origin: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Multer setup for uploads
const uploadsDir = path.join(__dirname, "uploads");
fs.ensureDirSync(uploadsDir);
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const safe = file.originalname.replace(/[^a-zA-Z0-9_.-]/g, "_");
    cb(null, unique + "-" + safe);
  },
});
const upload = multer({ storage });
app.use("/uploads", express.static(uploadsDir));

// Health check
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.get("/api/hello", (_req, res) => res.json({ message: "Hello from Express backend!" }));

/* ---------------- Products ---------------- */
app.get("/api/products", async (_req, res) => {
  const products = await Product.find();
  res.json(products);
});

app.get("/api/products/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Not found" });
  res.json(product);
});

app.post("/api/products", upload.array("images"), async (req, res) => {
  try {
    const { name, category, price, costPrice, quantity, supplier, lowStockThreshold } = req.body;
    if (!name || !category) return res.status(400).json({ message: "Missing fields" });

    const newProduct = new Product({
      name,
      category,
      price: Number(price) || 0,
      costPrice: Number(costPrice) || 0,
      quantity: Number(quantity) || 0,
      supplier: supplier || "",
      lowStockThreshold: Number(lowStockThreshold) || 0,
      images: (req.files || []).map(f => ({ path: `/uploads/${f.filename}`, filename: f.filename })),
    });

    await newProduct.save();
    res.status(201).json({ message: "Product created", product: newProduct });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error creating product" });
  }
});

app.put("/api/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Not found" });

    const fields = ["name","category","price","costPrice","quantity","supplier","lowStockThreshold"];
    fields.forEach(f => {
      if (req.body[f] !== undefined) product[f] = req.body[f];
    });
    product.updatedAt = new Date();
    await product.save();
    res.json({ message: "Product updated", product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating product" });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  const deleted = await Product.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: "Not found" });
  res.json({ message: "Product deleted" });
});

/* ---------------- Purchases ---------------- */
app.post("/api/purchases", async (req, res) => {
  try {
    const { productId, quantity, supplier, date } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0) return res.status(400).json({ message: "Invalid quantity" });

    product.quantity += qty;
    await product.save();

    const purchase = new Purchase({ productId, quantity: qty, supplier, date });
    await purchase.save();

    res.status(201).json({ message: "Purchase recorded", entry: purchase, product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error recording purchase" });
  }
});

app.get("/api/purchases", async (_req, res) => {
  const purchases = await Purchase.find();
  res.json(purchases);
});

app.get("/api/purchase-log", async (_req, res) => {
  const purchases = await Purchase.find().populate("productId");
  const log = purchases.map(p => ({
    id: p._id,
    productName: p.productId?.name || "Unknown Product",
    quantity: p.quantity,
    supplier: p.supplier,
    date: p.date,
  }));
  res.json(log);
});

/* ---------------- Sales ---------------- */
app.post("/api/sales", async (req, res) => {
  try {
    const { productId, quantitySold, date } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const qty = Number(quantitySold);
    if (!Number.isInteger(qty) || qty <= 0) return res.status(400).json({ message: "Invalid quantity" });
    if (product.quantity < qty) return res.status(400).json({ message: "Insufficient stock" });

    product.quantity -= qty;
    await product.save();

    const sale = new Sale({ productId, quantitySold: qty, date });
    await sale.save();

    res.status(201).json({ message: "Sale recorded", entry: sale, product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error recording sale" });
  }
});

app.get("/api/sales", async (_req, res) => {
  const sales = await Sale.find().populate("productId");
  const result = sales.map(s => ({
    id: s._id,
    productName: s.productId?.name || "Unknown Product",
    quantitySold: s.quantitySold,
    date: s.date,
  }));
  res.json(result);
});

/* ---------------- Settings ---------------- */
app.get("/api/settings", async (_req, res) => {
  let settings = await Setting.findOne();
  if (!settings) settings = await new Setting().save();
  res.json(settings);
});

app.post("/api/settings", async (req, res) => {
  try {
    const { businessStartDate } = req.body;
    if (!businessStartDate) return res.status(400).json({ message: "businessStartDate required" });

    let settings = await Setting.findOne();
    if (!settings) settings = new Setting();
    settings.businessStartDate = new Date(businessStartDate);
    await settings.save();
    res.json({ message: "Settings updated", settings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating settings" });
  }
});

/* ---------------- Start server ---------------- */
app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
