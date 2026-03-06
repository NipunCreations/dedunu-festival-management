const Notification = require('../models/Notification');
const emailService = require('./emailService');
const smsService = require('./smsService');

// Send multi-channel notification
exports.sendNotification = async (notificationData) => {
  try {
    // Create notification record
    const notification = await Notification.create(notificationData);

    // Send through enabled channels
    const results = {
      email: { success: false },
      sms: { success: false },
      whatsapp: { success: false }
    };

    // Send Email
    if (notificationData.channels.email) {
      const emailResult = await emailService.sendEmail({
        to: notificationData.recipient.email,
        subject: notificationData.title,
        html: notificationData.message
      });
      
      results.email = emailResult;
      notification.status.email = emailResult.success ? 'sent' : 'failed';
      
      if (!emailResult.success) {
        notification.error = emailResult.error;
      }
    }

    // Send SMS
    if (notificationData.channels.sms && notificationData.recipient.phone) {
      const smsResult = await smsService.sendSMS(
        notificationData.recipient.phone,
        notificationData.message.replace(/<[^>]*>/g, '') // Strip HTML tags
      );
      
      results.sms = smsResult;
      notification.status.sms = smsResult.success ? 'sent' : 'failed';
    }

    // Send WhatsApp
    if (notificationData.channels.whatsapp && notificationData.recipient.phone) {
      const whatsappResult = await smsService.sendWhatsApp(
        notificationData.recipient.phone,
        notificationData.message.replace(/<[^>]*>/g, '') // Strip HTML tags
      );
      
      results.whatsapp = whatsappResult;
      notification.status.whatsapp = whatsappResult.success ? 'sent' : 'failed';
    }

    // Update sent timestamp if any channel succeeded
    if (results.email.success || results.sms.success || results.whatsapp.success) {
      notification.sentAt = new Date();
    }

    await notification.save();

    return {
      success: true,
      notification: notification,
      channelResults: results
    };
  } catch (error) {
    console.error('❌ Notification error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Send quotation request notifications
exports.sendQuotationRequestNotifications = async (quotation) => {
  try {
    // Notification to admin
    const adminNotification = {
      type: 'quotation_request',
      recipient: {
        email: process.env.EMAIL_USER,
        phone: process.env.COMPANY_PHONE_2
      },
      title: `New Quotation Request - ${quotation.quotationId}`,
      message: `New quotation request from ${quotation.customer.name} for ${quotation.eventDetails.type}`,
      channels: {
        email: true,
        sms: true,
        whatsapp: process.env.WHATSAPP_ENABLED === 'true',
        inApp: true
      },
      relatedEntity: {
        entityType: 'quotation',
        entityId: quotation._id
      },
      priority: 'high'
    };

    // Notification to customer
    const customerNotification = {
      type: 'quotation_request',
      recipient: {
        email: quotation.customer.email,
        phone: quotation.customer.phone
      },
      title: 'Quotation Request Received',
      message: `Your quotation request ${quotation.quotationId} has been received successfully`,
      channels: {
        email: true,
        sms: true,
        whatsapp: process.env.WHATSAPP_ENABLED === 'true',
        inApp: false
      },
      relatedEntity: {
        entityType: 'quotation',
        entityId: quotation._id
      },
      priority: 'normal'
    };

    // Send both notifications
    await Promise.all([
      this.sendNotification(adminNotification),
      this.sendNotification(customerNotification),
      emailService.sendQuotationRequestEmail(quotation),
      emailService.sendQuotationConfirmationEmail(quotation),
      smsService.sendQuotationRequestSMS(quotation),
      smsService.sendQuotationConfirmationSMS(quotation)
    ]);

    return { success: true };
  } catch (error) {
    console.error('❌ Error sending quotation notifications:', error);
    return { success: false, error: error.message };
  }
};

// Send final quotation notifications
exports.sendFinalQuotationNotifications = async (quotation, pdfPath) => {
  try {
    const customerNotification = {
      type: 'quotation_sent',
      recipient: {
        email: quotation.customer.email,
        phone: quotation.customer.phone
      },
      title: `Your Quotation is Ready - ${quotation.quotationId}`,
      message: `Your quotation for ${quotation.eventDetails.type} is ready. Total: Rs. ${quotation.pricing.total.toLocaleString()}`,
      channels: {
        email: true,
        sms: true,
        whatsapp: process.env.WHATSAPP_ENABLED === 'true',
        inApp: false
      },
      relatedEntity: {
        entityType: 'quotation',
        entityId: quotation._id
      },
      priority: 'high'
    };

    await Promise.all([
      this.sendNotification(customerNotification),
      emailService.sendFinalQuotationEmail(quotation, pdfPath),
      smsService.sendFinalQuotationSMS(quotation)
    ]);

    return { success: true };
  } catch (error) {
    console.error('❌ Error sending final quotation notifications:', error);
    return { success: false, error: error.message };
  }
};
