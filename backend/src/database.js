// database.js - SQLite database module
const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs-extra");

const dbPath = path.join(__dirname, "data", "database.db");
const dataDir = path.join(__dirname, "data");

// Ensure data directory exists
fs.ensureDirSync(dataDir);

// Initialize database connection
let db = null;

function getDb() {
  if (!db) {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error("Error opening database:", err);
      } else {
        console.log("Connected to SQLite database");
      }
    });
  }
  return db;
}

// Initialize database schema
function initDatabase() {
  return new Promise((resolve, reject) => {
    const database = getDb();

    database.serialize(() => {
      // Products table
      database.run(`
        CREATE TABLE IF NOT EXISTS products (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          category TEXT NOT NULL,
          price REAL DEFAULT 0,
          costPrice REAL DEFAULT 0,
          quantity INTEGER DEFAULT 0,
          supplier TEXT DEFAULT '',
          lowStockThreshold INTEGER DEFAULT 0,
          images TEXT DEFAULT '[]',
          createdAt TEXT NOT NULL,
          updatedAt TEXT NOT NULL
        )
      `, (err) => {
        if (err) {
          console.error("Error creating products table:", err);
          reject(err);
          return;
        }
      });

      // Purchases table
      database.run(`
        CREATE TABLE IF NOT EXISTS purchases (
          id TEXT PRIMARY KEY,
          productId TEXT NOT NULL,
          quantity INTEGER NOT NULL,
          supplier TEXT DEFAULT '',
          date TEXT NOT NULL,
          FOREIGN KEY (productId) REFERENCES products(id)
        )
      `, (err) => {
        if (err) {
          console.error("Error creating purchases table:", err);
          reject(err);
          return;
        }
      });

      // Sales table
      database.run(`
        CREATE TABLE IF NOT EXISTS sales (
          id TEXT PRIMARY KEY,
          productId TEXT NOT NULL,
          quantitySold INTEGER NOT NULL,
          date TEXT NOT NULL,
          FOREIGN KEY (productId) REFERENCES products(id)
        )
      `, (err) => {
        if (err) {
          console.error("Error creating sales table:", err);
          reject(err);
          return;
        }
      });

      // Settings table
      database.run(`
        CREATE TABLE IF NOT EXISTS settings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          businessStartDate TEXT
        )
      `, (err) => {
        if (err) {
          console.error("Error creating settings table:", err);
          reject(err);
          return;
        }
      });

      // Revenue snapshots table
      database.run(`
        CREATE TABLE IF NOT EXISTS revenueSnapshots (
          id TEXT PRIMARY KEY,
          windowStart TEXT NOT NULL,
          windowEnd TEXT NOT NULL,
          revenue REAL DEFAULT 0,
          cost REAL DEFAULT 0,
          profit REAL DEFAULT 0,
          createdAt TEXT NOT NULL
        )
      `, (err) => {
        if (err) {
          console.error("Error creating revenueSnapshots table:", err);
          reject(err);
          return;
        }
      });

      // Bills table
      database.run(`
        CREATE TABLE IF NOT EXISTS bills (
          id TEXT PRIMARY KEY,
          billNumber TEXT NOT NULL,
          items TEXT NOT NULL,
          subtotal REAL DEFAULT 0,
          tax REAL DEFAULT 0,
          grandTotal REAL DEFAULT 0,
          createdAt TEXT NOT NULL
        )
      `, (err) => {
        if (err) {
          console.error("Error creating bills table:", err);
          reject(err);
          return;
        }
        console.log("Database schema initialized");
        resolve();
      });
    });
  });
}

// Products operations
const products = {
  getAll: () => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      database.all("SELECT * FROM products ORDER BY createdAt DESC", (err, rows) => {
        if (err) {
          reject(err);
          return;
        }
        // Parse images JSON
        const products = rows.map(row => ({
          ...row,
          images: JSON.parse(row.images || "[]"),
          price: row.price,
          costPrice: row.costPrice,
          quantity: row.quantity,
          lowStockThreshold: row.lowStockThreshold
        }));
        resolve(products);
      });
    });
  },

  getById: (id) => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      database.get("SELECT * FROM products WHERE id = ?", [id], (err, row) => {
        if (err) {
          reject(err);
          return;
        }
        if (!row) {
          resolve(null);
          return;
        }
        resolve({
          ...row,
          images: JSON.parse(row.images || "[]"),
          price: row.price,
          costPrice: row.costPrice,
          quantity: row.quantity,
          lowStockThreshold: row.lowStockThreshold
        });
      });
    });
  },

  create: (product) => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      const imagesJson = JSON.stringify(product.images || []);
      database.run(
        `INSERT INTO products (id, name, category, price, costPrice, quantity, supplier, lowStockThreshold, images, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          product.id,
          product.name,
          product.category,
          product.price || 0,
          product.costPrice || 0,
          product.quantity || 0,
          product.supplier || "",
          product.lowStockThreshold || 0,
          imagesJson,
          product.createdAt,
          product.updatedAt
        ],
        function(err) {
          if (err) {
            reject(err);
            return;
          }
          resolve({ ...product, id: product.id });
        }
      );
    });
  },

  update: (id, updates) => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      const fields = [];
      const values = [];

      if (updates.name !== undefined) {
        fields.push("name = ?");
        values.push(updates.name);
      }
      if (updates.category !== undefined) {
        fields.push("category = ?");
        values.push(updates.category);
      }
      if (updates.price !== undefined) {
        fields.push("price = ?");
        values.push(updates.price);
      }
      if (updates.costPrice !== undefined) {
        fields.push("costPrice = ?");
        values.push(updates.costPrice);
      }
      if (updates.quantity !== undefined) {
        fields.push("quantity = ?");
        values.push(updates.quantity);
      }
      if (updates.supplier !== undefined) {
        fields.push("supplier = ?");
        values.push(updates.supplier);
      }
      if (updates.lowStockThreshold !== undefined) {
        fields.push("lowStockThreshold = ?");
        values.push(updates.lowStockThreshold);
      }
      if (updates.images !== undefined) {
        fields.push("images = ?");
        values.push(JSON.stringify(updates.images));
      }

      fields.push("updatedAt = ?");
      values.push(new Date().toISOString());
      values.push(id);

      database.run(
        `UPDATE products SET ${fields.join(", ")} WHERE id = ?`,
        values,
        function(err) {
          if (err) {
            reject(err);
            return;
          }
          if (this.changes === 0) {
            resolve(null);
            return;
          }
          products.getById(id).then(resolve).catch(reject);
        }
      );
    });
  },

  delete: (id) => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      database.run("DELETE FROM products WHERE id = ?", [id], function(err) {
        if (err) {
          reject(err);
          return;
        }
        resolve(this.changes > 0);
      });
    });
  }
};

// Purchases operations
const purchases = {
  getAll: () => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      database.all("SELECT * FROM purchases ORDER BY date DESC", (err, rows) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(rows);
      });
    });
  },

  create: (purchase) => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      database.run(
        `INSERT INTO purchases (id, productId, quantity, supplier, date)
         VALUES (?, ?, ?, ?, ?)`,
        [
          purchase.id,
          purchase.productId,
          purchase.quantity,
          purchase.supplier || "",
          purchase.date
        ],
        function(err) {
          if (err) {
            reject(err);
            return;
          }
          resolve({ ...purchase, id: purchase.id });
        }
      );
    });
  },

  getPurchaseLog: () => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      database.all(
        `SELECT p.id, p.quantity, p.supplier, p.date, pr.name as productName
         FROM purchases p
         LEFT JOIN products pr ON p.productId = pr.id
         ORDER BY p.date DESC`,
        (err, rows) => {
          if (err) {
            reject(err);
            return;
          }
          resolve(rows.map(row => ({
            id: row.id,
            productName: row.productName || "Unknown Product",
            quantity: row.quantity,
            supplier: row.supplier || "",
            date: row.date
          })));
        }
      );
    });
  }
};

// Sales operations
const sales = {
  getAll: () => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      database.all("SELECT * FROM sales ORDER BY date DESC", (err, rows) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(rows);
      });
    });
  },

  create: (sale) => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      database.run(
        `INSERT INTO sales (id, productId, quantitySold, date)
         VALUES (?, ?, ?, ?)`,
        [sale.id, sale.productId, sale.quantitySold, sale.date],
        function(err) {
          if (err) {
            reject(err);
            return;
          }
          resolve({ ...sale, id: sale.id });
        }
      );
    });
  },

  getSalesLog: () => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      database.all(
        `SELECT s.id, s.quantitySold, s.date, pr.name as productName
         FROM sales s
         LEFT JOIN products pr ON s.productId = pr.id
         ORDER BY s.date DESC`,
        (err, rows) => {
          if (err) {
            reject(err);
            return;
          }
          resolve(rows.map(row => ({
            id: row.id,
            productName: row.productName || "Unknown Product",
            quantitySold: row.quantitySold,
            date: row.date
          })));
        }
      );
    });
  }
};

// Settings operations
const settings = {
  get: () => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      database.get("SELECT * FROM settings ORDER BY id DESC LIMIT 1", (err, row) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(row || { businessStartDate: null });
      });
    });
  },

  update: (businessStartDate) => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      // Check if settings exist
      database.get("SELECT * FROM settings ORDER BY id DESC LIMIT 1", (err, row) => {
        if (err) {
          reject(err);
          return;
        }
        if (row) {
          // Update existing
          database.run(
            "UPDATE settings SET businessStartDate = ? WHERE id = ?",
            [businessStartDate, row.id],
            function(updateErr) {
              if (updateErr) {
                reject(updateErr);
                return;
              }
              settings.get().then(resolve).catch(reject);
            }
          );
        } else {
          // Insert new
          database.run(
            "INSERT INTO settings (businessStartDate) VALUES (?)",
            [businessStartDate],
            function(insertErr) {
              if (insertErr) {
                reject(insertErr);
                return;
              }
              settings.get().then(resolve).catch(reject);
            }
          );
        }
      });
    });
  }
};

// Revenue snapshots operations
const revenueSnapshots = {
  getAll: () => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      database.all("SELECT * FROM revenueSnapshots ORDER BY createdAt DESC", (err, rows) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(rows);
      });
    });
  },

  create: (snapshot) => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      database.run(
        `INSERT INTO revenueSnapshots (id, windowStart, windowEnd, revenue, cost, profit, createdAt)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          snapshot.id,
          snapshot.windowStart,
          snapshot.windowEnd,
          snapshot.revenue,
          snapshot.cost,
          snapshot.profit,
          snapshot.createdAt
        ],
        function(err) {
          if (err) {
            reject(err);
            return;
          }
          resolve({ ...snapshot, id: snapshot.id });
        }
      );
    });
  }
};

// Bills operations
const bills = {
  getAll: () => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      database.all("SELECT * FROM bills ORDER BY createdAt DESC", (err, rows) => {
        if (err) {
          reject(err);
          return;
        }
        // Parse items JSON
        const bills = rows.map(row => ({
          ...row,
          items: JSON.parse(row.items || "[]"),
          subtotal: row.subtotal,
          tax: row.tax,
          grandTotal: row.grandTotal
        }));
        resolve(bills);
      });
    });
  },

  getById: (id) => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      database.get("SELECT * FROM bills WHERE id = ?", [id], (err, row) => {
        if (err) {
          reject(err);
          return;
        }
        if (!row) {
          resolve(null);
          return;
        }
        resolve({
          ...row,
          items: JSON.parse(row.items || "[]"),
          subtotal: row.subtotal,
          tax: row.tax,
          grandTotal: row.grandTotal
        });
      });
    });
  },

  create: (bill) => {
    return new Promise((resolve, reject) => {
      const database = getDb();
      const itemsJson = JSON.stringify(bill.items || []);
      database.run(
        `INSERT INTO bills (id, billNumber, items, subtotal, tax, grandTotal, createdAt)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          bill.id,
          bill.billNumber,
          itemsJson,
          bill.subtotal || 0,
          bill.tax || 0,
          bill.grandTotal || 0,
          bill.createdAt
        ],
        function(err) {
          if (err) {
            reject(err);
            return;
          }
          resolve({ ...bill, id: bill.id });
        }
      );
    });
  }
};

// Close database connection
function closeDb() {
  if (db) {
    db.close((err) => {
      if (err) {
        console.error("Error closing database:", err);
      } else {
        console.log("Database connection closed");
      }
    });
    db = null;
  }
}

module.exports = {
  initDatabase,
  getDb,
  closeDb,
  products,
  purchases,
  sales,
  settings,
  revenueSnapshots,
  bills
};

