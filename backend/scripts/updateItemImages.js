const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const Inventory = require('../models/Inventory');

const IMAGES_DIR = path.join(__dirname, '../../frontend/public/items');

async function updateItemImages() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Read all files from items directory
    const files = fs.readdirSync(IMAGES_DIR).filter(file => {
      const ext = path.extname(file).toLowerCase();
      return ['.jpg', '.jpeg', '.png', '.avif', '.webp'].includes(ext) && !file.startsWith('.');
    });

    console.log(`\n📁 Found ${files.length} image files`);

    let updatedCount = 0;
    let notFoundCount = 0;

    for (const file of files) {
      // Extract SKU from filename (e.g., CHR-001.jpg -> CHR-001)
      const skuId = path.parse(file).name.toUpperCase();
      const imageUrl = `/items/${file}`;

      // Find item by SKU
      const item = await Inventory.findOne({ skuId: skuId });

      if (item) {
        // Update the item with image URL
        item.images = [imageUrl];
        await item.save();
        console.log(`✅ Updated ${skuId} - ${item.itemName}: ${imageUrl}`);
        updatedCount++;
      } else {
        console.log(`⚠️  No item found for SKU: ${skuId}`);
        notFoundCount++;
      }
    }

    console.log(`\n📊 Summary:`);
    console.log(`   ✅ Successfully updated: ${updatedCount} items`);
    console.log(`   ⚠️  SKUs not found: ${notFoundCount}`);

    // Show items that still don't have images
    const itemsWithoutImages = await Inventory.find({ 
      $or: [
        { images: { $exists: false } },
        { images: { $size: 0 } }
      ]
    }).select('skuId itemName');

    if (itemsWithoutImages.length > 0) {
      console.log(`\n📋 Items still without images (${itemsWithoutImages.length}):`);
      itemsWithoutImages.forEach(item => {
        console.log(`   - ${item.skuId}: ${item.itemName}`);
      });
    } else {
      console.log(`\n🎉 All items now have images!`);
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
  }
}

updateItemImages();
