const axios = require('axios');
const Quotation = require('../models/Quotation');
const Inventory = require('../models/Inventory');
const notificationService = require('../utils/notificationService');

// @desc    Predict items using AI
// @route   POST /api/quotations/predict
// @access  Public
exports.predictQuotation = async (req, res) => {
  try {
    const { eventType, tier, guestCount, location, date, venue } = req.body;

    // Validate input
    if (!eventType || !tier || !guestCount || !location || !date) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Call AI service
    try {
      const aiResponse = await axios.post(`${process.env.AI_SERVICE_URL}/predict`, {
        eventType,
        tier,
        guestCount,
        location,
        date,
        venue
      });

      const prediction = aiResponse.data.data || aiResponse.data;

      // Fetch full item details from inventory
      const itemsWithDetails = await Promise.all(
        prediction.items.map(async (item) => {
          const inventoryItem = await Inventory.findOne({ skuId: item.skuId });
          return {
            ...item,
            itemName: inventoryItem?.itemName || item.name,
            category: inventoryItem?.mainCategory || item.category,
            unitPrice: item.unitPrice || inventoryItem?.unitPrice || item.price || 0,
            totalPrice: item.itemTotal || (item.quantity * (item.unitPrice || 0)),
            stockCount: inventoryItem?.stockCount,
            image: inventoryItem?.images?.[0]
          };
        })
      );

      res.json({
        success: true,
        prediction: {
          items: itemsWithDetails,
          pricing: prediction.pricing,
          confidence: prediction.confidence
        }
      });
    } catch (aiError) {
      console.error('AI Service error:', aiError.message);
      
      // Fallback to rule-based prediction if AI service is down
      const fallbackPrediction = await generateRuleBasedPrediction({
        eventType,
        tier,
        guestCount,
        location
      });

      return res.json({
        success: true,
        prediction: fallbackPrediction,
        message: 'Using rule-based prediction (AI service unavailable)'
      });
    }
  } catch (error) {
    console.error('Predict quotation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating prediction',
      error: error.message
    });
  }
};

// Rule-based fallback prediction
const generateRuleBasedPrediction = async ({ eventType, tier, guestCount, location }) => {
  const items = [];
  
  // Basic furniture calculation
  const chairsNeeded = Math.ceil(guestCount * 1.0);
  const tablesNeeded = Math.ceil(guestCount / 10);
  
  // Get appropriate chair type
  const chairType = tier === 'Luxury' ? 'CHR-002' : 'CHR-003';
  const chair = await Inventory.findOne({ skuId: chairType });
  if (chair) {
    items.push({
      skuId: chair.skuId,
      itemName: chair.itemName,
      category: chair.mainCategory,
      quantity: chairsNeeded,
      unitPrice: chair.unitPrice,
      totalPrice: chairsNeeded * chair.unitPrice
    });
  }

  // Get appropriate table type
  const tableType = tier === 'Luxury' ? 'TBL-001' : 'TBL-003';
  const table = await Inventory.findOne({ skuId: tableType });
  if (table) {
    items.push({
      skuId: table.skuId,
      itemName: table.itemName,
      category: table.mainCategory,
      quantity: tablesNeeded,
      unitPrice: table.unitPrice,
      totalPrice: tablesNeeded * table.unitPrice
    });
  }

  // Add glassware for weddings and corporate events
  if (['Wedding', 'Corporate Event', 'Birthday'].includes(eventType)) {
    const glassCount = Math.ceil(guestCount * 1.5);
    const glass = await Inventory.findOne({ skuId: tier === 'Luxury' ? 'GLS-003' : 'GLS-001' });
    if (glass) {
      items.push({
        skuId: glass.skuId,
        itemName: glass.itemName,
        category: glass.mainCategory,
        quantity: glassCount,
        unitPrice: glass.unitPrice,
        totalPrice: glassCount * glass.unitPrice
      });
    }
  }

  // Add marquee for outdoor events
  if (location === 'Outdoor' && guestCount > 50) {
    const marquee = await Inventory.findOne({ skuId: 'MQR-002' });
    if (marquee) {
      const marqueeCount = Math.ceil(guestCount / 100);
      items.push({
        skuId: marquee.skuId,
        itemName: marquee.itemName,
        category: marquee.mainCategory,
        quantity: marqueeCount,
        unitPrice: marquee.unitPrice,
        totalPrice: marqueeCount * marquee.unitPrice
      });
    }
  }

  // Calculate pricing
  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const transportCharge = guestCount > 100 ? 5000 : 3000;
  const setupCharge = guestCount > 100 ? 6000 : 4000;
  const total = subtotal + transportCharge + setupCharge;

  return {
    items,
    pricing: {
      subtotal,
      transportCharge,
      setupCharge,
      discount: 0,
      tax: 0,
      total
    },
    confidence: 75
  };
};

// @desc    Submit quotation request
// @route   POST /api/quotations/submit
// @access  Public
exports.submitQuotation = async (req, res) => {
  try {
    const {
      customer,
      eventDetails,
      items,
      pricing,
      aiPredicted,
      aiConfidenceScore,
      customerNotes
    } = req.body;

    // Create quotation
    const quotation = await Quotation.create({
      customer,
      eventDetails,
      items,
      pricing,
      aiPredicted: aiPredicted || false,
      aiConfidenceScore: aiConfidenceScore || null,
      customerNotes,
      status: 'pending',
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    });

    // Send notifications to admin and customer
    await notificationService.sendQuotationRequestNotifications(quotation);

    // Emit real-time notification via Socket.IO
    const io = req.app.get('io');
    io.emit('newQuotation', {
      quotationId: quotation.quotationId,
      customer: quotation.customer.name,
      total: quotation.pricing.total
    });

    res.status(201).json({
      success: true,
      message: 'Quotation request submitted successfully',
      quotation: {
        quotationId: quotation.quotationId,
        _id: quotation._id
      }
    });
  } catch (error) {
    console.error('Submit quotation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting quotation',
      error: error.message
    });
  }
};

// @desc    Get all quotations (admin)
// @route   GET /api/quotations
// @access  Private/Admin
exports.getAllQuotations = async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const quotations = await Quotation.find(query)
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: quotations.length,
      quotations
    });
  } catch (error) {
    console.error('Get quotations error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching quotations',
      error: error.message
    });
  }
};

// @desc    Get single quotation
// @route   GET /api/quotations/:id
// @access  Private
exports.getQuotationById = async (req, res) => {
  try {
    const quotation = await Quotation.findById(req.params.id)
      .populate('reviewedBy', 'name email');

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: 'Quotation not found'
      });
    }

    // Check if user is admin or the customer who created it
    if (req.user.role !== 'admin' && req.user.email !== quotation.customer.email) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this quotation'
      });
    }

    res.json({
      success: true,
      quotation
    });
  } catch (error) {
    console.error('Get quotation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching quotation',
      error: error.message
    });
  }
};

// @desc    Track quotation by quotationId (public)
// @route   GET /api/quotations/track/:quotationId
// @access  Public
exports.trackQuotation = async (req, res) => {
  try {
    const quotation = await Quotation.findOne({ quotationId: req.params.quotationId });

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: 'Quotation not found'
      });
    }

    // Return limited info for public tracking
    res.json({
      success: true,
      quotation: {
        quotationId: quotation.quotationId,
        status: quotation.status,
        eventType: quotation.eventDetails.type,
        eventDate: quotation.eventDetails.date,
        total: quotation.pricing.total,
        createdAt: quotation.createdAt,
        sentAt: quotation.sentAt,
        pdfUrl: quotation.pdfUrl
      }
    });
  } catch (error) {
    console.error('Track quotation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error tracking quotation',
      error: error.message
    });
  }
};

// @desc    Edit quotation (admin)
// @route   PUT /api/quotations/:id/edit
// @access  Private/Admin
exports.editQuotation = async (req, res) => {
  try {
    const { items, pricing, adminNotes } = req.body;

    const quotation = await Quotation.findById(req.params.id);

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: 'Quotation not found'
      });
    }

    // Update quotation
    if (items) quotation.items = items;
    if (pricing) quotation.pricing = pricing;
    if (adminNotes !== undefined) quotation.adminNotes = adminNotes;
    
    quotation.reviewedBy = req.user._id;
    quotation.reviewedAt = new Date();
    quotation.status = 'reviewed';

    await quotation.save();

    res.json({
      success: true,
      message: 'Quotation updated successfully',
      quotation
    });
  } catch (error) {
    console.error('Edit quotation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error editing quotation',
      error: error.message
    });
  }
};

// @desc    Approve and send quotation (admin)
// @route   PUT /api/quotations/:id/send
// @access  Private/Admin
exports.sendQuotation = async (req, res) => {
  try {
    const quotation = await Quotation.findById(req.params.id);

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: 'Quotation not found'
      });
    }

    // Generate PDF (placeholder - will implement later)
    const pdfUrl = `/quotations/${quotation.quotationId}.pdf`;
    
    quotation.status = 'sent';
    quotation.sentAt = new Date();
    quotation.pdfUrl = pdfUrl;
    quotation.reviewedBy = req.user._id;

    await quotation.save();

    // Send notifications
    await notificationService.sendFinalQuotationNotifications(quotation, pdfUrl);

    res.json({
      success: true,
      message: 'Quotation sent successfully',
      quotation
    });
  } catch (error) {
    console.error('Send quotation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending quotation',
      error: error.message
    });
  }
};

// @desc    Customer accepts quotation
// @route   PUT /api/quotations/:id/accept
// @access  Public
exports.acceptQuotation = async (req, res) => {
  try {
    const quotation = await Quotation.findById(req.params.id);

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: 'Quotation not found'
      });
    }

    quotation.status = 'accepted';
    await quotation.save();

    // Notify admin
    const io = req.app.get('io');
    io.emit('quotationAccepted', {
      quotationId: quotation.quotationId,
      customer: quotation.customer.name
    });

    res.json({
      success: true,
      message: 'Quotation accepted successfully',
      quotation
    });
  } catch (error) {
    console.error('Accept quotation error:', error);
    res.status(500).json({
      success: false,
      message: 'Error accepting quotation',
      error: error.message
    });
  }
};

// @desc    Get customer's quotations
// @route   GET /api/quotations/my-quotations
// @access  Private
exports.getMyQuotations = async (req, res) => {
  try {
    const quotations = await Quotation.find({ 'customer.email': req.user.email })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: quotations.length,
      quotations
    });
  } catch (error) {
    console.error('Get my quotations error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching quotations',
      error: error.message
    });
  }
};

// @desc    Get WhatsApp link for quotation (Free - no API required)
// @route   GET /api/quotations/:id/whatsapp
// @access  Public
exports.getWhatsAppLink = async (req, res) => {
  try {
    const quotation = await Quotation.findById(req.params.id);

    if (!quotation) {
      return res.status(404).json({ success: false, message: 'Quotation not found' });
    }

    const smsService = require('../utils/smsService');
    const whatsappLink = smsService.getQuotationWhatsAppLink(quotation);

    res.json({
      success: true,
      data: {
        whatsappLink,
        companyPhone: process.env.COMPANY_PHONE_2,
        message: 'Click this link to chat with us on WhatsApp about your quotation'
      }
    });
  } catch (error) {
    console.error('Get WhatsApp link error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate WhatsApp link' });
  }
};

// @desc    Update quotation status
// @route   PATCH /api/quotations/:id/status
// @access  Private/Admin
exports.updateQuotationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const quotation = await Quotation.findById(req.params.id);

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: 'Quotation not found'
      });
    }

    // Validate status
    const validStatuses = ['pending', 'reviewed', 'approved', 'sent', 'accepted', 'rejected', 'expired'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    quotation.status = status;
    
    // Update reviewed fields if status is reviewed
    if (status === 'reviewed' && !quotation.reviewedAt) {
      quotation.reviewedBy = req.user._id;
      quotation.reviewedAt = Date.now();
    }

    // Update sent date if status is sent
    if (status === 'sent' && !quotation.sentAt) {
      quotation.sentAt = Date.now();
    }

    await quotation.save();

    res.json({
      success: true,
      message: 'Status updated successfully',
      quotation
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating status',
      error: error.message
    });
  }
};
