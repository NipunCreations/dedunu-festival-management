// Standard CRUD controllers for remaining models
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Invoice = require('../models/Invoice');
const Income = require('../models/Income');
const Expense = require('../models/Expense');
const Employee = require('../models/Employee');
const SalaryPayment = require('../models/SalaryPayment');
const Notification = require('../models/Notification');

// Generic get all function
const getAll = (Model) => async (req, res) => {
  try {
    const { page = 1, limit = 10, ...filters } = req.query;
    const skip = (page - 1) * limit;

    const items = await Model.find(filters)
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Model.countDocuments(filters);

    res.json({
      success: true,
      count: items.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: items
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Error fetching ${Model.modelName.toLowerCase()}s`,
      error: error.message
    });
  }
};

// Generic get by ID
const getById = (Model) => async (req, res) => {
  try {
    const item = await Model.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: `${Model.modelName} not found`
      });
    }

    res.json({
      success: true,
      data: item
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Error fetching ${Model.modelName.toLowerCase()}`,
      error: error.message
    });
  }
};

// Generic create
const create = (Model) => async (req, res) => {
  try {
    const item = await Model.create(req.body);

    res.status(201).json({
      success: true,
      message: `${Model.modelName} created successfully`,
      data: item
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Error creating ${Model.modelName.toLowerCase()}`,
      error: error.message
    });
  }
};

// Generic update
const update = (Model) => async (req, res) => {
  try {
    const item = await Model.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: `${Model.modelName} not found`
      });
    }

    res.json({
      success: true,
      message: `${Model.modelName} updated successfully`,
      data: item
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Error updating ${Model.modelName.toLowerCase()}`,
      error: error.message
    });
  }
};

// Generic delete
const remove = (Model) => async (req, res) => {
  try {
    const item = await Model.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: `${Model.modelName} not found`
      });
    }

    res.json({
      success: true,
      message: `${Model.modelName} deleted successfully`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: `Error deleting ${Model.modelName.toLowerCase()}`,
      error: error.message
    });
  }
};

// Export controllers for each model
module.exports = {
  // Events
  eventController: {
    getAll: getAll(Event),
    getById: getById(Event),
    create: create(Event),
    update: update(Event),
    remove: remove(Event),
    getPublished: async (req, res) => {
      try {
        const events = await Event.find({ isPublished: true })
          .sort({ date: -1 });
        res.json({ success: true, count: events.length, data: events });
      } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching events', error: error.message });
      }
    }
  },

  // Bookings
  bookingController: {
    getAll: getAll(Booking),
    getById: getById(Booking),
    create: create(Booking),
    update: update(Booking),
    remove: remove(Booking)
  },

  // Invoices
  invoiceController: {
    getAll: getAll(Invoice),
    getById: getById(Invoice),
    create: create(Invoice),
    update: update(Invoice),
    remove: remove(Invoice),
    recordPayment: async (req, res) => {
      try {
        const invoice = await Invoice.findById(req.params.id);
        if (!invoice) {
          return res.status(404).json({ success: false, message: 'Invoice not found' });
        }

        const { amount, method, reference, notes } = req.body;
        
        invoice.paymentHistory.push({
          amount,
          method,
          reference,
          notes,
          date: new Date()
        });

        const totalPaid = invoice.paymentHistory.reduce((sum, payment) => sum + payment.amount, 0);
        invoice.pricing.advancePaid = totalPaid;
        invoice.pricing.balanceDue = invoice.pricing.total - totalPaid;

        if (invoice.pricing.balanceDue <= 0) {
          invoice.paymentStatus = 'paid';
          invoice.status = 'paid';
        } else if (totalPaid > 0) {
          invoice.paymentStatus = 'partial';
        }

        await invoice.save();

        res.json({
          success: true,
          message: 'Payment recorded successfully',
          data: invoice
        });
      } catch (error) {
        res.status(500).json({ success: false, message: 'Error recording payment', error: error.message });
      }
    }
  },

  // Income
  incomeController: {
    getAll: getAll(Income),
    getById: getById(Income),
    create: async (req, res) => {
      try {
        const income = await Income.create({
          ...req.body,
          receivedBy: req.user._id
        });
        res.status(201).json({ success: true, message: 'Income recorded successfully', data: income });
      } catch (error) {
        res.status(500).json({ success: false, message: 'Error recording income', error: error.message });
      }
    },
    update: update(Income),
    remove: remove(Income)
  },

  // Expenses
  expenseController: {
    getAll: getAll(Expense),
    getById: getById(Expense),
    create: create(Expense),
    update: update(Expense),
    remove: remove(Expense),
    approve: async (req, res) => {
      try {
        const expense = await Expense.findById(req.params.id);
        if (!expense) {
          return res.status(404).json({ success: false, message: 'Expense not found' });
        }

        expense.status = 'approved';
        expense.approvedBy = req.user._id;
        await expense.save();

        res.json({ success: true, message: 'Expense approved', data: expense });
      } catch (error) {
        res.status(500).json({ success: false, message: 'Error approving expense', error: error.message });
      }
    }
  },

  // Employees
  employeeController: {
    getAll: getAll(Employee),
    getById: getById(Employee),
    create: create(Employee),
    update: update(Employee),
    remove: remove(Employee)
  },

  // Salary Payments
  salaryController: {
    getAll: getAll(SalaryPayment),
    getById: getById(SalaryPayment),
    create: async (req, res) => {
      try {
        const salary = await SalaryPayment.create({
          ...req.body,
          paidBy: req.user._id
        });
        res.status(201).json({ success: true, message: 'Salary payment recorded', data: salary });
      } catch (error) {
        res.status(500).json({ success: false, message: 'Error recording salary', error: error.message });
      }
    },
    update: update(SalaryPayment),
    remove: remove(SalaryPayment)
  },

  // Notifications
  notificationController: {
    getAll: async (req, res) => {
      try {
        const notifications = await Notification.find({
          'recipient.userId': req.user._id
        })
          .sort({ createdAt: -1 })
          .limit(50);

        res.json({ success: true, count: notifications.length, data: notifications });
      } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching notifications', error: error.message });
      }
    },
    markAsRead: async (req, res) => {
      try {
        await Notification.findByIdAndUpdate(req.params.id, {
          'status.inApp': 'read',
          readAt: new Date()
        });

        res.json({ success: true, message: 'Notification marked as read' });
      } catch (error) {
        res.status(500).json({ success: false, message: 'Error updating notification', error: error.message });
      }
    }
  }
};
