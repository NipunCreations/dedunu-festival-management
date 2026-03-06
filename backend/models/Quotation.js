const mongoose = require('mongoose');

const quotationSchema = new mongoose.Schema({
  quotationId: {
    type: String,
    unique: true
  },
  customer: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    company: { type: String },
    address: { type: String }
  },
  eventDetails: {
    type: {
      type: String,
      required: true,
      enum: ['Wedding', 'Corporate Event', 'Birthday', 'Festival', 'Funeral', 'Musical Show', 'DJ Party', 'Engagement', 'School Event', 'Hotel Event', 'Other']
    },
    tier: {
      type: String,
      required: true,
      enum: ['Luxury', 'Normal']
    },
    guestCount: {
      type: Number,
      required: true
    },
    location: {
      type: String,
      enum: ['Indoor', 'Outdoor', 'Both'],
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    duration: {
      hours: Number,
      days: Number
    },
    venue: {
      type: String
    }
  },
  items: [{
    skuId: { type: String, required: true },
    itemName: { type: String, required: true },
    category: { type: String },
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    totalPrice: { type: Number, required: true }
  }],
  pricing: {
    subtotal: { type: Number, required: true },
    transportCharge: { type: Number, default: 0 },
    setupCharge: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    discountReason: { type: String },
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true }
  },
  aiPredicted: {
    type: Boolean,
    default: false
  },
  aiConfidenceScore: {
    type: Number,
    min: 0,
    max: 100
  },
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'approved', 'sent', 'accepted', 'rejected', 'expired'],
    default: 'pending'
  },
  adminNotes: {
    type: String
  },
  customerNotes: {
    type: String
  },
  pdfUrl: {
    type: String
  },
  expiryDate: {
    type: Date
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  },
  sentAt: {
    type: Date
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

// Generate quotation ID
quotationSchema.pre('save', async function(next) {
  if (!this.quotationId) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('Quotation').countDocuments();
    this.quotationId = `Q-${year}-${String(count + 1).padStart(4, '0')}`;
  }
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Quotation', quotationSchema);
