const mongoose = require('mongoose');
const fs = require('fs');
const csv = require('csv-parser');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Inventory = require('../models/Inventory');

// Connect to database
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch((err) => {
    console.error('❌ MongoDB Connection Error:', err);
    process.exit(1);
  });

const importInventory = async () => {
  try {
    console.log('🌱 Importing inventory data from CSV...');
    
    const inventoryItems = [];
    const csvPath = '/Users/nipunfernando/Downloads/Dedunu Festival Inventory List.csv';

    // Check if file exists
    if (!fs.existsSync(csvPath)) {
      console.error('❌ CSV file not found at:', csvPath);
      process.exit(1);
    }

    // Read CSV file
    await new Promise((resolve, reject) => {
      fs.createReadStream(csvPath)
        .pipe(csv())
        .on('data', (row) => {
          // Skip empty rows
          if (!row.SKU_ID || !row.Item_Name) return;

          // Parse unit price (handle special cases like "50 (per Squar feet)")
          let unitPrice = 0;
          let priceType = 'fixed';
          
          if (row.Unit_Price) {
            if (row.Unit_Price.includes('per')) {
              const match = row.Unit_Price.match(/\d+/);
              unitPrice = match ? parseInt(match[0]) : 0;
              priceType = 'per_sqft';
            } else {
              unitPrice = parseInt(row.Unit_Price) || 0;
            }
          }

          // Parse stock count
          let stockCount = 0;
          if (row.Stock_Count && row.Stock_Count.trim() !== '') {
            stockCount = parseInt(row.Stock_Count) || 0;
          }

          // Parse AI tags
          const aiTags = row.AI_Tags ? row.AI_Tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [];

          const item = {
            skuId: row.SKU_ID.trim(),
            itemName: row.Item_Name.trim(),
            mainCategory: row.Main_Category.trim(),
            serviceTier: row.Service_Tier.trim(),
            unitPrice: unitPrice,
            priceType: priceType,
            stockCount: stockCount,
            aiTags: aiTags,
            isAvailable: true
          };

          inventoryItems.push(item);
        })
        .on('end', resolve)
        .on('error', reject);
    });

    console.log(`📦 Found ${inventoryItems.length} items in CSV`);

    // Clear existing inventory
    await Inventory.deleteMany({});
    console.log('🗑️  Cleared existing inventory');

    // Insert new items
    await Inventory.insertMany(inventoryItems);
    console.log(`✅ Successfully imported ${inventoryItems.length} inventory items`);

    // Show sample items
    console.log('\n📋 Sample items imported:');
    inventoryItems.slice(0, 5).forEach(item => {
      console.log(`  - ${item.skuId}: ${item.itemName} (${item.mainCategory}, ${item.serviceTier}, Rs.${item.unitPrice}, Stock: ${item.stockCount})`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error importing inventory:', error);
    process.exit(1);
  }
};

importInventory();
