const mongoose = require('mongoose');
const fs = require('fs');
const csv = require('csv-parser');
require('dotenv').config();

const Inventory = require('../models/Inventory');
const User = require('../models/User');

// Connect to database
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB Connected'))
.catch((err) => console.error('❌ MongoDB Connection Error:', err));

// Seed inventory from CSV
const seedInventory = async () => {
  try {
    console.log('🌱 Seeding inventory data...');
    
    // Clear existing inventory
    await Inventory.deleteMany({});
    console.log('🗑️  Cleared existing inventory');

    const inventoryItems = [];
    const csvPath = '../../Dedunu Festival Inventory List.csv';

    // Read CSV file
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (row) => {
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

        // Parse AI tags
        const aiTags = row.AI_Tags ? row.AI_Tags.split(',').map(tag => tag.trim()) : [];

        const item = {
          skuId: row.SKU_ID,
          itemName: row.Item_Name,
          mainCategory: row.Main_Category,
          serviceTier: row.Service_Tier,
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
          console.log(`✅ Successfully seeded ${inventoryItems.length} inventory items`);
        } catch (error) {
          console.error('❌ Error inserting inventory:', error);
        }
      });

  } catch (error) {
    console.error('❌ Error seeding inventory:', error);
  }
};

// Create default admin user
const createAdminUser = async () => {
  try {
    console.log('👤 Creating admin user...');
    
    // Check if admin exists
    const existingAdmin = await User.findOne({ email: 'admin@dedunufestival.com' });
    
    if (existingAdmin) {
      console.log('ℹ️  Admin user already exists');
      return;
    }

    const admin = await User.create({
      name: 'W.C.N. Fernando',
      email: 'admin@dedunufestival.com',
      password: 'admin123', // Change this in production!
      phone: '0777202336',
      role: 'admin',
      isActive: true
    });

    console.log('✅ Admin user created successfully');
    console.log('📧 Email: admin@dedunufestival.com');
    console.log('🔑 Password: admin123');
    console.log('⚠️  Please change the password after first login!');
  } catch (error) {
    console.error('❌ Error creating admin:', error);
  }
};

// Run seeder
const seedDatabase = async () => {
  try {
    await createAdminUser();
    await seedInventory();
    
    console.log('\n✨ Database seeding completed!');
    console.log('You can now start the server with: npm run dev');
    
    // Wait a bit for async operations to complete
    setTimeout(() => {
      process.exit(0);
    }, 3000);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
