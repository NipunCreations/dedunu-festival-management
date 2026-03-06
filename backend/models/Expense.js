const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  expenseId: {
    type: String,
    required: true,
    unique: true
  },
  category: {
    type: String,
    required: true,
    enum: ['inventory_purchase', 'maintenance', 'transport', 'utilities', 'rent', 'marketing', 'salaries', 'insurance', 'taxes', 'other']
  },
  amount: {
    type: Number,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  vendor: {
    name: { type: String },
    contact: { type: String }
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'bank_transfer', 'card', 'cheque', 'other'],
    required: true
  },
  reference: {
    type: String
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  receiptUrl: {
    type: String
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'paid', 'rejected'],
    default: 'pending'
  },
  notes: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Generate expense ID
expenseSchema.pre('save', async function(next) {
  if (!this.expenseId) {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const count = await mongoose.model('Expense').countDocuments();
    this.expenseId = `EXP-${year}${month}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Expense', expenseSchema);
