// migrate.js - Migrate data from db.json to SQLite
const fs = require("fs-extra");
const path = require("path");
const db = require("./database");

const dbJsonPath = path.join(__dirname, "data", "db.json");

async function migrate() {
  try {
    console.log("Starting migration from JSON to SQLite...");

    // Initialize database
    await db.initDatabase();
    console.log("Database initialized");

    // Check if db.json exists
    if (!fs.existsSync(dbJsonPath)) {
      console.log("No db.json file found. Migration skipped.");
      return;
    }

    // Read JSON data
    const jsonData = fs.readJsonSync(dbJsonPath);
    console.log("Loaded data from db.json");

    // Migrate products
    if (jsonData.products && jsonData.products.length > 0) {
      console.log(`Migrating ${jsonData.products.length} products...`);
      for (const product of jsonData.products) {
        try {
          await db.products.create(product);
        } catch (err) {
          console.error(`Error migrating product ${product.id}:`, err.message);
        }
      }
      console.log("Products migrated successfully");
    }

    // Migrate purchases
    if (jsonData.purchases && jsonData.purchases.length > 0) {
      console.log(`Migrating ${jsonData.purchases.length} purchases...`);
      for (const purchase of jsonData.purchases) {
        try {
          await db.purchases.create(purchase);
        } catch (err) {
          console.error(`Error migrating purchase ${purchase.id}:`, err.message);
        }
      }
      console.log("Purchases migrated successfully");
    }

    // Migrate sales
    if (jsonData.sales && jsonData.sales.length > 0) {
      console.log(`Migrating ${jsonData.sales.length} sales...`);
      for (const sale of jsonData.sales) {
        try {
          await db.sales.create(sale);
        } catch (err) {
          console.error(`Error migrating sale ${sale.id}:`, err.message);
        }
      }
      console.log("Sales migrated successfully");
    }

    // Migrate settings
    if (jsonData.settings) {
      console.log("Migrating settings...");
      if (jsonData.settings.businessStartDate) {
        try {
          await db.settings.update(jsonData.settings.businessStartDate);
          console.log("Settings migrated successfully");
        } catch (err) {
          console.error("Error migrating settings:", err.message);
        }
      }
    }

    // Migrate revenue snapshots
    if (jsonData.revenueSnapshots && jsonData.revenueSnapshots.length > 0) {
      console.log(`Migrating ${jsonData.revenueSnapshots.length} revenue snapshots...`);
      for (const snapshot of jsonData.revenueSnapshots) {
        try {
          await db.revenueSnapshots.create(snapshot);
        } catch (err) {
          console.error(`Error migrating snapshot ${snapshot.id}:`, err.message);
        }
      }
      console.log("Revenue snapshots migrated successfully");
    }

    console.log("\n✅ Migration completed successfully!");
    console.log("You can now use SQLite database. The db.json file is kept as backup.");

  } catch (err) {
    console.error("Migration error:", err);
    process.exit(1);
  } finally {
    db.closeDb();
  }
}

// Run migration if called directly
if (require.main === module) {
  migrate();
}

module.exports = { migrate };

