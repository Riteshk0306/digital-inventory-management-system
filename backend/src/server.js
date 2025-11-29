// server.js
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs-extra");
const multer = require("multer");
const db = require("./database");

const app = express();
const PORT = process.env.PORT || 4000;

// allow cross-origin requests from frontend
app.use(cors({ origin: true }));

// allow JSON and urlencoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Storage paths
const dataDir = path.join(__dirname, "data");
const uploadsDir = path.join(__dirname, "uploads");
fs.ensureDirSync(dataDir);
fs.ensureDirSync(uploadsDir);

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const safe = file.originalname.replace(/[^a-zA-Z0-9_.-]/g, "_");
    cb(null, unique + "-" + safe);
  },
});
const upload = multer({ storage });

// Serve uploads statically so frontend can access
app.use("/uploads", express.static(uploadsDir));

// Health & demo routes
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.get("/api/hello", (_req, res) => res.json({ message: "Hello from Express backend!" }));

/* ---------------- Products ---------------- */
app.get("/api/products", async (_req, res) => {
  try {
    const products = await db.products.getAll();
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching products" });
  }
});

app.get("/api/products/:id", async (req, res) => {
  try {
    const product = await db.products.getById(req.params.id);
    if (!product) return res.status(404).json({ message: "Not found" });
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching product" });
  }
});

app.post("/api/products", upload.array("images"), async (req, res) => {
  try {
    const { name, category, price, costPrice, quantity, supplier, lowStockThreshold } = req.body;
    if (!name || !category) return res.status(400).json({ message: "Missing fields" });

    const id = String(Date.now());
    const newProduct = {
      id,
      name,
      category,
      price: Number(price) || 0,
      costPrice: Number(costPrice) || 0,
      quantity: Number(quantity) || 0,
      supplier: supplier || "",
      lowStockThreshold: Number(lowStockThreshold) || 0,
      images: (req.files || []).map((f) => ({
        path: `/uploads/${f.filename}`,
        filename: f.filename,
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const product = await db.products.create(newProduct);
    res.status(201).json({ message: "Product created", product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error creating product" });
  }
});

app.put("/api/products/:id", async (req, res) => {
  try {
    const { name, category, price, costPrice, quantity, supplier, lowStockThreshold } = req.body;
    const updates = {};
    
    if (name !== undefined) updates.name = name;
    if (category !== undefined) updates.category = category;
    if (price !== undefined) updates.price = Number(price);
    if (costPrice !== undefined) updates.costPrice = Number(costPrice);
    if (quantity !== undefined) updates.quantity = Number(quantity);
    if (supplier !== undefined) updates.supplier = supplier;
    if (lowStockThreshold !== undefined) updates.lowStockThreshold = Number(lowStockThreshold);

    const product = await db.products.update(req.params.id, updates);
    if (!product) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Product updated", product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating product" });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    const deleted = await db.products.delete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Not found" });
    res.json({ message: "Product deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting product" });
  }
});

/* ---------------- Purchases ---------------- */
app.post("/api/purchases", async (req, res) => {
  try {
    const { productId, quantity, date, supplier } = req.body;
    const product = await db.products.getById(String(productId));
    if (!product) return res.status(404).json({ message: "Product not found" });

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0) return res.status(400).json({ message: "Invalid quantity" });

    // Update product quantity
    await db.products.update(product.id, { quantity: product.quantity + qty });

    const entry = {
      id: String(Date.now()),
      productId: product.id,
      quantity: qty,
      supplier: supplier || "",
      date: date || new Date().toISOString(),
    };

    const purchase = await db.purchases.create(entry);
    const updatedProduct = await db.products.getById(product.id);
    res.status(201).json({ message: "Purchase recorded", entry: purchase, product: updatedProduct });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error recording purchase" });
  }
});

app.get("/api/purchases", async (_req, res) => {
  try {
    const purchases = await db.purchases.getAll();
    res.json(purchases);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching purchases" });
  }
});

// NEW: Purchase log for frontend with product names
app.get("/api/purchase-log", async (_req, res) => {
  try {
    const log = await db.purchases.getPurchaseLog();
    res.json(log);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching purchase log" });
  }
});

/* ---------------- Sales ---------------- */
app.post("/api/sales", async (req, res) => {
  try {
    const { productId, quantitySold, date } = req.body;
    const product = await db.products.getById(String(productId));
    if (!product) return res.status(404).json({ message: "Product not found" });

    const qty = Number(quantitySold);
    if (!Number.isInteger(qty) || qty <= 0) return res.status(400).json({ message: "Invalid quantity" });
    if (product.quantity < qty) return res.status(400).json({ message: "Insufficient stock" });

    // Update product quantity
    await db.products.update(product.id, { quantity: product.quantity - qty });

    // Generate unique ID using timestamp + random number to avoid collisions
    const uniqueId = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const entry = {
      id: uniqueId,
      productId: product.id,
      quantitySold: qty,
      date: date || new Date().toISOString()
    };

    const sale = await db.sales.create(entry);
    const updatedProduct = await db.products.getById(product.id);
    res.status(201).json({ message: "Sale recorded", entry: sale, product: updatedProduct });
  } catch (err) {
    console.error("Error recording sale:", err);
    const errorMessage = err.message || "Error recording sale";
    res.status(500).json({ message: errorMessage, error: err.toString() });
  }
});

app.get("/api/sales", async (_req, res) => {
  try {
    const sales = await db.sales.getAll();
    res.json(sales);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching sales" });
  }
});

// Sales log for frontend with product names
app.get("/api/sales-log", async (_req, res) => {
  try {
    const log = await db.sales.getSalesLog();
    res.json(log);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching sales log" });
  }
});

/* ---------------- Reports & Settings ---------------- */
app.get("/api/reports/summary", async (_req, res) => {
  try {
    const [products, sales, purchases] = await Promise.all([
      db.products.getAll(),
      db.sales.getAll(),
      db.purchases.getAll()
    ]);

    const totalProducts = products.length;
    const totalStock = products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
    const totalSales = sales.reduce((sum, s) => sum + (Number(s.quantitySold) || 0), 0);
    const totalPurchases = purchases.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
    res.json({ totalProducts, totalStock, totalSales, totalPurchases });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching summary" });
  }
});

app.get("/api/reports/low-stock", async (_req, res) => {
  try {
    const products = await db.products.getAll();
    const items = products
      .map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        quantity: Number(p.quantity) || 0,
        lowStockThreshold: Number(p.lowStockThreshold) || 0,
        supplier: p.supplier || "",
      }))
      .filter((p) => p.lowStockThreshold > 0 && p.quantity <= p.lowStockThreshold)
      .sort((a, b) => a.quantity - b.quantity);
    res.json({ count: items.length, items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching low stock items" });
  }
});

app.get("/api/settings", async (_req, res) => {
  try {
    const settings = await db.settings.get();
    res.json(settings || { businessStartDate: null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching settings" });
  }
});

app.post("/api/settings", async (req, res) => {
  try {
    const { businessStartDate } = req.body || {};
    if (!businessStartDate) return res.status(400).json({ message: "businessStartDate required (ISO date)" });
    const settings = await db.settings.update(businessStartDate);
    res.json({ message: "Settings updated", settings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating settings" });
  }
});

app.get("/api/reports/revenue", async (req, res) => {
  try {
    const settings = await db.settings.get();
    const startISO = settings?.businessStartDate;
    if (!startISO) return res.status(400).json({ message: "businessStartDate not set" });
    const anchor = new Date(startISO);
    if (isNaN(anchor.getTime())) return res.status(400).json({ message: "Invalid businessStartDate" });

    const now = new Date();
    const anchorDay = anchor.getDate();
    const cycleStart = new Date(now.getFullYear(), now.getMonth(), anchorDay);
    if (now < cycleStart) cycleStart.setMonth(cycleStart.getMonth() - 1);
    const cycleEnd = new Date(cycleStart);
    cycleEnd.setMonth(cycleEnd.getMonth() + 1);

    const [products, allSales] = await Promise.all([
      db.products.getAll(),
      db.sales.getAll()
    ]);

    const productById = new Map(products.map(p => [String(p.id), p]));
    const salesInWindow = allSales.filter(s => {
      const d = new Date(s.date);
      return d >= cycleStart && d < cycleEnd;
    });

    let revenue = 0, cost = 0;
    const productSales = {};
    for (const s of salesInWindow) {
      const product = productById.get(String(s.productId));
      const qty = Number(s.quantitySold) || 0;
      const sellPrice = Number(product?.price) || 0;
      const unitCost = Number(product?.costPrice) || 0;
      revenue += qty * sellPrice;
      cost += qty * unitCost;
      const key = String(s.productId);
      productSales[key] = (productSales[key] || 0) + qty;
    }
    const profit = revenue - cost;

    let topProduct = null;
    if (Object.keys(productSales).length > 0) {
      const topId = Object.entries(productSales).sort((a, b) => b[1] - a[1])[0][0];
      const p = productById.get(String(topId));
      topProduct = p ? { id: p.id, name: p.name, units: productSales[topId] } : null;
    }

    res.json({
      window: { start: cycleStart.toISOString(), end: cycleEnd.toISOString() },
      revenue,
      cost,
      profit,
      topProduct,
      salesCount: salesInWindow.length,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching revenue report" });
  }
});

/* ---------------- Bills ---------------- */
app.post("/api/bills", async (req, res) => {
  try {
    const { billNumber, items, subtotal, tax, grandTotal } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Bill must have at least one item" });
    }

    const bill = {
      id: `${Date.now()}-${Math.round(Math.random() * 1e9)}`,
      billNumber: billNumber || `BILL-${Date.now()}`,
      items,
      subtotal: Number(subtotal) || 0,
      tax: Number(tax) || 0,
      grandTotal: Number(grandTotal) || 0,
      createdAt: new Date().toISOString()
    };

    const createdBill = await db.bills.create(bill);
    res.status(201).json({ message: "Bill saved", bill: createdBill });
  } catch (err) {
    console.error("Error saving bill:", err);
    res.status(500).json({ message: "Error saving bill", error: err.toString() });
  }
});

app.get("/api/bills", async (_req, res) => {
  try {
    const bills = await db.bills.getAll();
    res.json(bills);
  } catch (err) {
    console.error("Error fetching bills:", err);
    res.status(500).json({ message: "Error fetching bills" });
  }
});

app.get("/api/bills/:id", async (req, res) => {
  try {
    const bill = await db.bills.getById(req.params.id);
    if (!bill) return res.status(404).json({ message: "Bill not found" });
    res.json(bill);
  } catch (err) {
    console.error("Error fetching bill:", err);
    res.status(500).json({ message: "Error fetching bill" });
  }
});

app.post("/api/reports/revenue/snapshot", async (req, res) => {
  try {
    const settings = await db.settings.get();
    if (!settings?.businessStartDate) return res.status(400).json({ message: "businessStartDate not set" });

    const now = new Date();
    const anchor = new Date(settings.businessStartDate);
    const anchorDay = anchor.getDate();
    let cycleStart = new Date(now.getFullYear(), now.getMonth(), anchorDay);
    if (now < cycleStart) cycleStart.setMonth(cycleStart.getMonth() - 1);
    const cycleEnd = new Date(cycleStart);
    cycleEnd.setMonth(cycleEnd.getMonth() + 1);

    const [products, allSales] = await Promise.all([
      db.products.getAll(),
      db.sales.getAll()
    ]);

    const productById = new Map(products.map(p => [String(p.id), p]));
    const salesInWindow = allSales.filter(s => {
      const d = new Date(s.date);
      return d >= cycleStart && d < cycleEnd;
    });

    let revenue = 0, cost = 0;
    for (const s of salesInWindow) {
      const product = productById.get(String(s.productId));
      const qty = Number(s.quantitySold) || 0;
      const sellPrice = Number(product?.price) || 0;
      const unitCost = Number(product?.costPrice) || 0;
      revenue += qty * sellPrice;
      cost += qty * unitCost;
    }

    const profit = revenue - cost;
    const snapshot = {
      id: String(Date.now()),
      windowStart: cycleStart.toISOString(),
      windowEnd: cycleEnd.toISOString(),
      revenue,
      cost,
      profit,
      createdAt: new Date().toISOString(),
    };

    await db.revenueSnapshots.create(snapshot);
    res.status(201).json({ message: "Snapshot saved", snapshot });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error saving snapshot" });
  }
});

/* ---------------- Start server ---------------- */
// Initialize database and start server
db.initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Backend listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to initialize database:", err);
    process.exit(1);
  });

// Graceful shutdown
process.on("SIGINT", () => {
  db.closeDb();
  process.exit(0);
});
