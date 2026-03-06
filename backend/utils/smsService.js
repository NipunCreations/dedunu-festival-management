const twilio = require('twilio');

// Initialize Twilio client only if credentials are provided
let client = null;
const hasTwilioCredentials = process.env.TWILIO_ACCOUNT_SID && 
                             process.env.TWILIO_ACCOUNT_SID.startsWith('AC') &&
                             process.env.TWILIO_AUTH_TOKEN;

if (hasTwilioCredentials) {
  client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
  console.log('✓ Twilio client initialized');
} else {
  console.log('⚠ Twilio credentials not configured - SMS features disabled');
}

// Send SMS
exports.sendSMS = async (to, message) => {
  try {
    if (!client) {
      console.warn('⚠️  Twilio credentials not configured');
      return { success: false, error: 'SMS service not configured' };
    }

    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to
    });

    console.log('✅ SMS sent:', result.sid);
    return { success: true, messageId: result.sid };
  } catch (error) {
    console.error('❌ SMS error:', error);
    return { success: false, error: error.message };
  }
};

// Send WhatsApp message
exports.sendWhatsApp = async (to, message) => {
  try {
    if (!process.env.WHATSAPP_ENABLED || process.env.WHATSAPP_ENABLED === 'false') {
      console.warn('⚠️  WhatsApp service not enabled');
      return { success: false, error: 'WhatsApp service not enabled' };
    }

    if (!client) {
      console.warn('⚠️  Twilio credentials not configured');
      return { success: false, error: 'WhatsApp service not configured' };
    }

    // Format phone number for WhatsApp (must include whatsapp: prefix)
    const whatsappNumber = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;
    
    const result = await client.messages.create({
      body: message,
      from: process.env.WHATSAPP_PHONE_NUMBER,
      to: whatsappNumber
    });

    console.log('✅ WhatsApp sent:', result.sid);
    return { success: true, messageId: result.sid };
  } catch (error) {
    console.error('❌ WhatsApp error:', error);
    return { success: false, error: error.message };
  }
};

// Quotation request SMS to admin
exports.sendQuotationRequestSMS = async (quotation) => {
  const message = `Dedunu Festival: New quotation request ${quotation.quotationId} from ${quotation.customer.name}. ${quotation.eventDetails.type}, ${quotation.eventDetails.guestCount} guests, Rs. ${quotation.pricing.total.toLocaleString()}. Review now.`;
  
  // Send to admin phone (you can configure this in .env)
  return await this.sendSMS(process.env.COMPANY_PHONE_2, message);
};

// Quotation confirmation SMS to customer
exports.sendQuotationConfirmationSMS = async (quotation) => {
  const message = `Dedunu Festival: Your quotation request ${quotation.quotationId} has been received. We'll send final quote within 24hrs. Track: ${process.env.FRONTEND_URL}/track/${quotation.quotationId}`;
  
  return await this.sendSMS(quotation.customer.phone, message);
};

// Final quotation SMS to customer
exports.sendFinalQuotationSMS = async (quotation) => {
  const message = `Dedunu Festival: Your quotation ${quotation.quotationId} is ready! Total: Rs. ${quotation.pricing.total.toLocaleString()}. Check email for PDF or visit ${process.env.FRONTEND_URL}/quotations/${quotation.quotationId}`;
  
  return await this.sendSMS(quotation.customer.phone, message);
};

// WhatsApp quotation request to admin
exports.sendQuotationRequestWhatsApp = async (quotation) => {
  const message = `🔔 *New Quotation Request*\n\n` +
    `ID: ${quotation.quotationId}\n` +
    `Customer: ${quotation.customer.name}\n` +
    `Event: ${quotation.eventDetails.type}\n` +
    `Guests: ${quotation.eventDetails.guestCount}\n` +
    `Total: Rs. ${quotation.pricing.total.toLocaleString()}\n\n` +
    `Please review and approve.`;
  
  // Send to admin WhatsApp
  return await this.sendWhatsApp(process.env.COMPANY_PHONE_2, message);
};

// WhatsApp quotation confirmation to customer
exports.sendQuotationConfirmationWhatsApp = async (quotation) => {
  const message = `✅ *Quotation Request Received*\n\n` +
    `Thank you for your interest!\n\n` +
    `Quotation ID: ${quotation.quotationId}\n` +
    `Event: ${quotation.eventDetails.type}\n` +
    `Date: ${new Date(quotation.eventDetails.date).toLocaleDateString()}\n\n` +
    `We'll send your final quotation within 24 hours.\n\n` +
    `Track: ${process.env.FRONTEND_URL}/track/${quotation.quotationId}\n\n` +
    `_Dedunu Festival Goods Suppliers_\n` +
    `📞 031-2275437, 0777-202336`;
  
  return await this.sendWhatsApp(quotation.customer.phone, message);
};

// WhatsApp final quotation to customer
exports.sendFinalQuotationWhatsApp = async (quotation) => {
  const message = `📄 *Your Quotation is Ready!*\n\n` +
    `Quotation ID: ${quotation.quotationId}\n` +
    `Total Amount: *Rs. ${quotation.pricing.total.toLocaleString()}*\n\n` +
    `Please check your email for the detailed PDF quotation.\n\n` +
    `View online: ${process.env.FRONTEND_URL}/quotations/${quotation.quotationId}\n\n` +
    `To proceed with booking, reply YES or call us.\n\n` +
    `_Dedunu Festival Goods Suppliers_\n` +
    `📞 031-2275437, 0777-202336`;
  
  return await this.sendWhatsApp(quotation.customer.phone, message);
};

// Generate WhatsApp link (Free - no API required)
exports.generateWhatsAppLink = (phone, message) => {
  // Remove non-numeric characters and add country code if missing
  const cleanPhone = phone.replace(/\D/g, '');
  const formattedPhone = cleanPhone.startsWith('94') ? cleanPhone : `94${cleanPhone}`;
  
  // Encode message for URL
  const encodedMessage = encodeURIComponent(message);
  
  // Generate WhatsApp web link
  return `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
};

// Generate WhatsApp link for quotation
exports.getQuotationWhatsAppLink = (quotation) => {
  const message = `Hi Dedunu Festival,\n\nI want to discuss quotation ${quotation.quotationId} for ${quotation.eventDetails.type} event.\n\nEvent Date: ${new Date(quotation.eventDetails.date).toLocaleDateString()}\nGuests: ${quotation.eventDetails.guestCount}\nTotal: Rs. ${quotation.pricing.total.toLocaleString()}`;
  
  return this.generateWhatsAppLink(process.env.COMPANY_PHONE_2, message);
};
