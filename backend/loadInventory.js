const mongoose = require('mongoose');
const fs = require('fs');
const csv = require('csv-parser');
require('dotenv').config();

const Inventory = require('./models/Inventory');

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    
    // Clear existing inventory
    await Inventory.deleteMany({});
    console.log('Cleared sample data');

    const inventoryItems = [];
    const csvPath = '../Dedunu Festival Inventory List.csv';

    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
        if (!row.SKU_ID || row.SKU_ID.trim() === '') return;
        
        let unitPrice = 0;
        let priceType = 'fixed';
        
        if (row.Unit_Price) {
          if (row.Unit_Price.includes('per') || row.Unit_Price.includes('Squar')) {
            const match = row.Unit_Price.match(/\d+/);
            unitPrice = match ? parseInt(match[0]) : 0;
            priceType = 'per_sqft';
          } else {
            unitPrice = parseInt(row.Unit_Price) || 0;
          }
        }

        const aiTags = row.AI_Tags ? row.AI_Tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [];

        const item = {
          skuId: row.SKU_ID.trim(),
          itemName: row.Item_Name.trim(),
          mainCategory: row.Main_Category.trim(),
          serviceTier: row.Service_Tier.trim(),
          unitPrice: unitPrice,
          priceType: priceType,
          stockCount: parseInt(row.Stock_Count) || 0,
          aiTags: aiTags,
          isAvailable: true
        };

        inventoryItems.push(item);
      })
      .on('end', async () => {
        try {
          await Inventory.insertMany(inventoryItems);
          console.log(`✅ Successfully loaded ${inventoryItems.length} items from your CSV file`);
          console.log('\nSample items loaded:');
          inventoryItems.slice(0, 5).forEach(item => {
            console.log(`  - ${item.skuId}: ${item.itemName} (${item.mainCategory})`);
          });
          process.exit(0);
        } catch (error) {
          console.error('Error inserting inventory:', error.message);
          process.exit(1);
        }
      });
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
