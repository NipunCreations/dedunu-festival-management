const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  skuId: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  itemName: {
    type: String,
    required: true
  },
  mainCategory: {
    type: String,
    required: true,
    enum: ['Furniture', 'Marquee', 'Stage', 'Glassware', 'Dineware', 'Cutlery', 'Linen', 'Catering', 'Other']
  },
  serviceTier: {
    type: String,
    required: true,
    enum: ['Luxury', 'Normal']
  },
  unitPrice: {
    type: Number,
    required: true
  },
  priceType: {
    type: String,
    enum: ['fixed', 'per_sqft'],
    default: 'fixed'
  },
  stockCount: {
    type: Number,
    required: true,
    default: 0
  },
  aiTags: {
    type: [String],
    default: []
  },
  description: {
    type: String
  },
  images: [{
    type: String // URL to image
  }],
  specifications: {
    type: Map,
    of: String
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
inventorySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Inventory', inventorySchema);
