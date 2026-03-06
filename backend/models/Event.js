const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  eventType: {
    type: String,
    required: true,
    enum: ['Wedding', 'Corporate Event', 'Birthday', 'Festival', 'Musical Show', 'DJ Party', 'Other']
  },
  description: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  guestCount: {
    type: Number
  },
  images: [{
    url: { type: String, required: true },
    caption: { type: String }
  }],
  videos: [{
    url: { type: String },
    embedCode: { type: String },
    thumbnail: { type: String }
  }],
  highlights: [{
    type: String
  }],
  itemsUsed: [{
    skuId: { type: String },
    itemName: { type: String },
    quantity: { type: Number }
  }],
  testimonial: {
    clientName: { type: String },
    feedback: { type: String },
    rating: { type: Number, min: 1, max: 5 }
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isPublished: {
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

eventSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Event', eventSchema);
