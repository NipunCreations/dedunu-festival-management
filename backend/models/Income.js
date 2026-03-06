const mongoose = require('mongoose');

const incomeSchema = new mongoose.Schema({
  incomeId: {
    type: String,
    required: true,
    unique: true
  },
  source: {
    type: String,
    required: true,
    enum: ['booking', 'advance_payment', 'balance_payment', 'late_fee', 'damage_charge', 'other']
  },
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking'
  },
  invoiceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Invoice'
  },
  amount: {
    type: Number,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'bank_transfer', 'card', 'cheque', 'other'],
    required: true
  },
  reference: {
    type: String
  },
  description: {
    type: String,
    required: true
  },
  customerName: {
    type: String
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  receivedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  notes: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Generate income ID
incomeSchema.pre('save', async function(next) {
  if (!this.incomeId) {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const count = await mongoose.model('Income').countDocuments();
    this.incomeId = `INC-${year}${month}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Income', incomeSchema);
