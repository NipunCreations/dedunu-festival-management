const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingId: {
    type: String,
    required: true,
    unique: true
  },
  quotationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quotation'
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  customer: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String }
  },
  eventDetails: {
    type: { type: String, required: true },
    date: { type: Date, required: true },
    venue: { type: String, required: true },
    guestCount: { type: Number, required: true },
    startTime: { type: String },
    endTime: { type: String }
  },
  items: [{
    skuId: { type: String, required: true },
    itemName: { type: String, required: true },
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    totalPrice: { type: Number, required: true }
  }],
  pricing: {
    total: { type: Number, required: true },
    advancePaid: { type: Number, default: 0 },
    balanceDue: { type: Number, required: true }
  },
  delivery: {
    address: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String },
    instructions: { type: String },
    status: {
      type: String,
      enum: ['pending', 'dispatched', 'delivered', 'setup_complete'],
      default: 'pending'
    }
  },
  return: {
    expectedDate: { type: Date },
    actualDate: { type: Date },
    status: {
      type: String,
      enum: ['pending', 'collected', 'completed'],
      default: 'pending'
    },
    condition: {
      type: String,
      enum: ['good', 'damaged', 'missing'],
      default: 'good'
    },
    notes: { type: String }
  },
  status: {
    type: String,
    enum: ['confirmed', 'in_progress', 'completed', 'cancelled'],
    default: 'confirmed'
  },
  assignedStaff: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee'
  }],
  notes: {
    type: String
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

// Generate booking ID
bookingSchema.pre('save', async function(next) {
  if (!this.bookingId) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('Booking').countDocuments();
    this.bookingId = `BK-${year}-${String(count + 1).padStart(4, '0')}`;
  }
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Booking', bookingSchema);
