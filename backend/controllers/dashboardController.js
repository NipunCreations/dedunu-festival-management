const Quotation = require('../models/Quotation');
const Booking = require('../models/Booking');
const Invoice = require('../models/Invoice');
const Income = require('../models/Income');
const Expense = require('../models/Expense');
const Inventory = require('../models/Inventory');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfYear = new Date(today.getFullYear(), 0, 1);

    // Get counts
    const [
      pendingQuotations,
      totalBookings,
      activeBookings,
      lowStockItems
    ] = await Promise.all([
      Quotation.countDocuments({ status: 'pending' }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: { $in: ['confirmed', 'in_progress'] } }),
      Inventory.countDocuments({ stockCount: { $lt: 10 } })
    ]);

    // Get income
    const [
      monthlyIncome,
      yearlyIncome,
      totalIncome
    ] = await Promise.all([
      Income.aggregate([
        { $match: { date: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Income.aggregate([
        { $match: { date: { $gte: startOfYear } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Income.aggregate([
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    // Get expenses
    const [monthlyExpenses, yearlyExpenses] = await Promise.all([
      Expense.aggregate([
        { $match: { date: { $gte: startOfMonth }, status: 'paid' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Expense.aggregate([
        { $match: { date: { $gte: startOfYear }, status: 'paid' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    res.json({
      success: true,
      stats: {
        quotations: {
          pending: pendingQuotations
        },
        bookings: {
          total: totalBookings,
          active: activeBookings
        },
        inventory: {
          lowStock: lowStockItems
        },
        financial: {
          monthlyIncome: monthlyIncome[0]?.total || 0,
          yearlyIncome: yearlyIncome[0]?.total || 0,
          totalIncome: totalIncome[0]?.total || 0,
          monthlyExpenses: monthlyExpenses[0]?.total || 0,
          yearlyExpenses: yearlyExpenses[0]?.total || 0,
          monthlyProfit: (monthlyIncome[0]?.total || 0) - (monthlyExpenses[0]?.total || 0),
          yearlyProfit: (yearlyIncome[0]?.total || 0) - (yearlyExpenses[0]?.total || 0)
        }
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard statistics',
      error: error.message
    });
  }
};

// @desc    Get revenue analytics
// @route   GET /api/dashboard/revenue
// @access  Private/Admin
exports.getRevenueAnalytics = async (req, res) => {
  try {
    const { period = 'monthly', year = new Date().getFullYear() } = req.query;

    let groupBy;
    if (period === 'daily') {
      groupBy = { $dayOfMonth: '$date' };
    } else if (period === 'monthly') {
      groupBy = { $month: '$date' };
    } else {
      groupBy = { $year: '$date' };
    }

    const revenueData = await Income.aggregate([
      {
        $match: {
          date: {
            $gte: new Date(`${year}-01-01`),
            $lte: new Date(`${year}-12-31`)
          }
        }
      },
      {
        $group: {
          _id: groupBy,
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      period,
      year: parseInt(year),
      data: revenueData
    });
  } catch (error) {
    console.error('Get revenue error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching revenue analytics',
      error: error.message
    });
  }
};

// @desc    Get recent activities
// @route   GET /api/dashboard/recent-activities
// @access  Private/Admin
exports.getRecentActivities = async (req, res) => {
  try {
    const [recentQuotations, recentBookings] = await Promise.all([
      Quotation.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('quotationId customer.name eventDetails.type pricing.total status createdAt'),
      Booking.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('bookingId customer.name eventDetails.type pricing.total status createdAt')
    ]);

    res.json({
      success: true,
      recentQuotations,
      recentBookings
    });
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recent activities',
      error: error.message
    });
  }
};

// @desc    Get upcoming events
// @route   GET /api/dashboard/upcoming-events
// @access  Private/Admin
exports.getUpcomingEvents = async (req, res) => {
  try {
    const upcomingBookings = await Booking.find({
      'eventDetails.date': { $gte: new Date() },
      status: { $in: ['confirmed', 'in_progress'] }
    })
      .sort({ 'eventDetails.date': 1 })
      .limit(10);

    res.json({
      success: true,
      count: upcomingBookings.length,
      events: upcomingBookings
    });
  } catch (error) {
    console.error('Get upcoming events error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching upcoming events',
      error: error.message
    });
  }
};
