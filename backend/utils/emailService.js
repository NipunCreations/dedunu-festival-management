const nodemailer = require('nodemailer');

// Create email transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });
};

// Send email
exports.sendEmail = async (options) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html
    };

    if (options.attachments) {
      mailOptions.attachments = options.attachments;
    }

    const info = await transporter.sendMail(mailOptions);
    
    console.log('✅ Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email error:', error);
    return { success: false, error: error.message };
  }
};

// Quotation request notification email to admin
exports.sendQuotationRequestEmail = async (quotation) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: white; padding: 20px; margin: 15px 0; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .label { font-weight: bold; color: #667eea; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
        .urgent { color: #e74c3c; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔔 New Quotation Request</h1>
          <p style="margin: 0;">Dedunu Festival Goods Suppliers</p>
        </div>
        <div class="content">
          <p class="urgent">⚠️ Action Required: New quotation request received</p>
          
          <div class="info-box">
            <p><span class="label">Quotation ID:</span> ${quotation.quotationId}</p>
            <p><span class="label">Status:</span> <strong>PENDING APPROVAL</strong></p>
          </div>

          <div class="info-box">
            <h3>Client Information</h3>
            <p><span class="label">Name:</span> ${quotation.customer.name}</p>
            <p><span class="label">Email:</span> ${quotation.customer.email}</p>
            <p><span class="label">Phone:</span> ${quotation.customer.phone}</p>
          </div>

          <div class="info-box">
            <h3>Event Details</h3>
            <p><span class="label">Type:</span> ${quotation.eventDetails.type}</p>
            <p><span class="label">Tier:</span> ${quotation.eventDetails.tier}</p>
            <p><span class="label">Guest Count:</span> ${quotation.eventDetails.guestCount}</p>
            <p><span class="label">Date:</span> ${new Date(quotation.eventDetails.date).toLocaleDateString()}</p>
            <p><span class="label">Location:</span> ${quotation.eventDetails.location}</p>
          </div>

          <div class="info-box">
            <h3>Pricing Summary</h3>
            <p><span class="label">Subtotal:</span> Rs. ${quotation.pricing.subtotal.toLocaleString()}</p>
            <p><span class="label">Transport:</span> Rs. ${quotation.pricing.transportCharge.toLocaleString()}</p>
            <p><span class="label">Setup:</span> Rs. ${quotation.pricing.setupCharge.toLocaleString()}</p>
            <p><span class="label" style="font-size: 18px;">Total:</span> <strong style="font-size: 18px;">Rs. ${quotation.pricing.total.toLocaleString()}</strong></p>
          </div>

          ${quotation.aiPredicted ? `
          <div class="info-box" style="background: #e8f5e9;">
            <p>🤖 <strong>AI Generated Quotation</strong></p>
            <p>Confidence Score: ${quotation.aiConfidenceScore}%</p>
          </div>
          ` : ''}

          <p style="margin-top: 30px;">Please review and approve this quotation within 24 hours.</p>
          
          <a href="${process.env.FRONTEND_URL}/admin/quotations/${quotation._id}" class="button">View Full Details & Approve</a>
        </div>
      </div>
    </body>
    </html>
  `;

  return await this.sendEmail({
    to: process.env.EMAIL_USER,
    subject: `🔔 New Quotation Request - ${quotation.quotationId}`,
    html: html
  });
};

// Quotation confirmation email to customer
exports.sendQuotationConfirmationEmail = async (quotation) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: white; padding: 20px; margin: 15px 0; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .success { color: #27ae60; font-weight: bold; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ Quotation Request Received</h1>
          <p style="margin: 0;">Dedunu Festival Goods Suppliers</p>
        </div>
        <div class="content">
          <p class="success">✓ Your quotation request has been received successfully!</p>
          
          <div class="info-box">
            <p><strong>Quotation ID:</strong> ${quotation.quotationId}</p>
            <p><strong>Event Type:</strong> ${quotation.eventDetails.type}</p>
            <p><strong>Guest Count:</strong> ${quotation.eventDetails.guestCount}</p>
            <p><strong>Event Date:</strong> ${new Date(quotation.eventDetails.date).toLocaleDateString()}</p>
          </div>

          <p>Our team will review your request and send you the final quotation within <strong>24 hours</strong>.</p>
          
          <p>You can track the status of your quotation anytime:</p>
          
          <a href="${process.env.FRONTEND_URL}/track/${quotation.quotationId}" class="button">Track Your Quotation</a>

          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
            <p style="margin: 0;"><strong>Dedunu Festival Goods Suppliers</strong></p>
            <p style="margin: 5px 0;">No. 110/A, Convent Road, Palangathure, Kochchikade</p>
            <p style="margin: 5px 0;">Tel: 031-2275437, 0777-202336</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return await this.sendEmail({
    to: quotation.customer.email,
    subject: `Quotation Request Received - ${quotation.quotationId}`,
    html: html
  });
};

// Send final quotation to customer
exports.sendFinalQuotationEmail = async (quotation, pdfPath) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .info-box { background: white; padding: 20px; margin: 15px 0; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .button { display: inline-block; background: #27ae60; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 10px 5px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📄 Your Quotation is Ready!</h1>
          <p style="margin: 0;">Dedunu Festival Goods Suppliers</p>
        </div>
        <div class="content">
          <p>Dear ${quotation.customer.name},</p>
          
          <p>Thank you for your interest in our services. Please find attached your quotation for the ${quotation.eventDetails.type} event.</p>

          <div class="info-box">
            <p><strong>Quotation ID:</strong> ${quotation.quotationId}</p>
            <p><strong>Total Amount:</strong> <span style="font-size: 20px; color: #667eea;">Rs. ${quotation.pricing.total.toLocaleString()}</span></p>
            <p><strong>Valid Until:</strong> ${new Date(quotation.expiryDate).toLocaleDateString()}</p>
          </div>

          <p>The detailed quotation is attached as a PDF. Please review it and let us know if you would like to proceed.</p>

          <div style="text-align: center;">
            <a href="${process.env.FRONTEND_URL}/quotations/${quotation.quotationId}/accept" class="button">Accept Quotation</a>
            <a href="${process.env.FRONTEND_URL}/contact" class="button" style="background: #667eea;">Request Changes</a>
          </div>

          <div style="margin-top: 30px; padding: 15px; background: #fff3cd; border-left: 4px solid #ffc107; border-radius: 5px;">
            <p style="margin: 0;"><strong>Terms & Conditions:</strong></p>
            <ul style="margin: 10px 0;">
              <li>30% advance payment required to confirm booking</li>
              <li>Balance payable on delivery</li>
              <li>Items must be returned within 24 hours of event completion</li>
            </ul>
          </div>

          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
            <p style="margin: 0;"><strong>Dedunu Festival Goods Suppliers</strong></p>
            <p style="margin: 5px 0;">No. 110/A, Convent Road, Palangathure, Kochchikade</p>
            <p style="margin: 5px 0;">Tel: 031-2275437, 0777-202336</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return await this.sendEmail({
    to: quotation.customer.email,
    subject: `Your Quotation - ${quotation.quotationId} | Dedunu Festival`,
    html: html,
    attachments: pdfPath ? [{
      filename: `Quotation-${quotation.quotationId}.pdf`,
      path: pdfPath
    }] : []
  });
};
