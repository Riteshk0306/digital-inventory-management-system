// migrate-bills.js - Add bills table to existing database
const db = require("./database");

async function migrateBills() {
  try {
    console.log("Adding bills table to database...");
    
    const database = db.getDb();
    
    return new Promise((resolve, reject) => {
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
        console.log("✅ Bills table created successfully!");
        resolve();
      });
    });
  } catch (err) {
    console.error("Migration error:", err);
    process.exit(1);
  } finally {
    db.closeDb();
  }
}

// Run migration if called directly
if (require.main === module) {
  migrateBills();
}

module.exports = { migrateBills };

