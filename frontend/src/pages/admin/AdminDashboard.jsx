import React, { useEffect, useState } from 'react';
import { quotationAPI, bookingAPI, incomeAPI, inventoryAPI } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    pendingQuotations: 0,
    activeBookings: 0,
    lowStockItems: 0,
  });
  const [recentQuotations, setRecentQuotations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load stats in parallel
      const [quotationStats, bookings, incomeStats, lowStock, quotations] = await Promise.all([
        quotationAPI.getStats(),
        bookingAPI.getAll({ status: 'Confirmed', limit: 10 }),
        incomeAPI.getStats({ period: 'month' }),
        inventoryAPI.getLowStock(),
        quotationAPI.getAll({ limit: 5, sort: '-createdAt' }),
      ]);

      setStats({
        totalRevenue: incomeStats.data.total || 0,
        pendingQuotations: quotationStats.data.pending || 0,
        activeBookings: bookings.data.total || 0,
        lowStockItems: lowStock.data.items?.length || 0,
      });

      setRecentQuotations(quotations.data.quotations || []);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="spinner"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      icon: '💰',
      color: 'bg-green-50 text-green-600',
      trend: '+12.5%',
    },
    {
      title: 'Pending Quotations',
      value: stats.pendingQuotations,
      icon: '📋',
      color: 'bg-yellow-50 text-yellow-600',
      badge: 'Requires Action',
    },
    {
      title: 'Active Bookings',
      value: stats.activeBookings,
      icon: '📅',
      color: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Low Stock Alerts',
      value: stats.lowStockItems,
      icon: '⚠️',
      color: 'bg-red-50 text-red-600',
      badge: stats.lowStockItems > 0 ? 'Check Inventory' : null,
    },
  ];

  const getStatusBadge = (status) => {
    const badges = {
      Pending: 'badge-warning',
      Approved: 'badge-success',
      Rejected: 'badge-danger',
      Draft: 'badge-info',
    };
    return badges[status] || 'badge';
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="card bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <h1 className="text-3xl font-bold mb-2">Welcome Back! 👋</h1>
        <p className="text-primary-100">
          Here's what's happening with your business today
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="card hover:shadow-xl transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${stat.color}`}>
                {stat.icon}
              </div>
              {stat.trend && (
                <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded">
                  {stat.trend}
                </span>
              )}
            </div>
            <h3 className="text-sm text-gray-600 mb-1">{stat.title}</h3>
            <p className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</p>
            {stat.badge && (
              <span className="text-xs font-medium text-gray-500">{stat.badge}</span>
            )}
          </div>
        ))}
      </div>

      {/* Recent Quotations */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Recent Quotations</h2>
          <a href="/admin/quotations" className="text-primary-600 hover:text-primary-700 font-medium text-sm">
            View All →
          </a>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th className="table-header">Quotation #</th>
                <th className="table-header">Customer</th>
                <th className="table-header">Event Type</th>
                <th className="table-header">Amount</th>
                <th className="table-header">AI Confidence</th>
                <th className="table-header">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentQuotations.map((quotation) => (
                <tr key={quotation._id} className="hover:bg-gray-50">
                  <td className="table-cell font-mono text-sm">{quotation.quotationNumber}</td>
                  <td className="table-cell">
                    <div>
                      <div className="font-medium">{quotation.customerInfo?.name}</div>
                      <div className="text-xs text-gray-500">{quotation.customerInfo?.email}</div>
                    </div>
                  </td>
                  <td className="table-cell">{quotation.eventDetails?.eventType}</td>
                  <td className="table-cell font-semibold">{formatCurrency(quotation.totalAmount)}</td>
                  <td className="table-cell">
                    <span className="badge-info">{quotation.aiConfidence}%</span>
                  </td>
                  <td className="table-cell">
                    <span className={getStatusBadge(quotation.status)}>{quotation.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {recentQuotations.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No quotations yet
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <a href="/admin/quotations" className="card-hover text-center">
          <div className="text-4xl mb-3">📋</div>
          <h3 className="font-bold mb-2">Manage Quotations</h3>
          <p className="text-sm text-gray-600">Review and process customer quotations</p>
        </a>

        <a href="/admin/inventory" className="card-hover text-center">
          <div className="text-4xl mb-3">📦</div>
          <h3 className="font-bold mb-2">Update Inventory</h3>
          <p className="text-sm text-gray-600">Add and manage rental items</p>
        </a>

        <a href="/admin/bookings" className="card-hover text-center">
          <div className="text-4xl mb-3">📅</div>
          <h3 className="font-bold mb-2">View Bookings</h3>
          <p className="text-sm text-gray-600">Check upcoming event bookings</p>
        </a>
      </div>
    </div>
  );
};

export default AdminDashboard;
