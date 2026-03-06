const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['quotation_request', 'quotation_approved', 'quotation_sent', 'booking_confirmed', 'payment_received', 'event_reminder', 'system', 'other']
  },
  recipient: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    email: { type: String },
    phone: { type: String }
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  channels: {
    email: { type: Boolean, default: false },
    sms: { type: Boolean, default: false },
    whatsapp: { type: Boolean, default: false },
    inApp: { type: Boolean, default: true }
  },
  relatedEntity: {
    entityType: {
      type: String,
      enum: ['quotation', 'booking', 'invoice', 'payment', 'other']
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId
    }
  },
  status: {
    email: { type: String, enum: ['pending', 'sent', 'failed', 'not_sent'], default: 'not_sent' },
    sms: { type: String, enum: ['pending', 'sent', 'failed', 'not_sent'], default: 'not_sent' },
    whatsapp: { type: String, enum: ['pending', 'sent', 'failed', 'not_sent'], default: 'not_sent' },
    inApp: { type: String, enum: ['unread', 'read'], default: 'unread' }
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  },
  scheduledFor: {
    type: Date
  },
  sentAt: {
    type: Date
  },
  readAt: {
    type: Date
  },
  error: {
    type: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Notification', notificationSchema);
