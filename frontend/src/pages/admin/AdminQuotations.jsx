import React, { useState, useEffect } from 'react';
import { quotationAPI } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';

const AdminQuotations = () => {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editedItems, setEditedItems] = useState([]);
  const [editedCharges, setEditedCharges] = useState({
    transportCharge: 0,
    setupCharge: 0,
  });
  const [filters, setFilters] = useState({
    status: 'all',
    search: '',
  });

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    reviewed: 'bg-blue-100 text-blue-800',
    approved: 'bg-green-100 text-green-800',
    sent: 'bg-purple-100 text-purple-800',
    accepted: 'bg-emerald-100 text-emerald-800',
    rejected: 'bg-red-100 text-red-800',
    expired: 'bg-gray-100 text-gray-800',
  };

  useEffect(() => {
    fetchQuotations();
  }, []);

  const fetchQuotations = async () => {
    try {
      setLoading(true);
      const response = await quotationAPI.getAll();
      setQuotations(response.data.quotations || []);
      setError('');
    } catch (err) {
      setError('Failed to load quotations');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (quotation) => {
    setSelectedQuotation(quotation);
    setEditedItems(quotation.items || []);
    setEditedCharges({
      transportCharge: quotation.pricing?.transportCharge || 0,
      setupCharge: quotation.pricing?.setupCharge || 0,
    });
    setEditMode(false);
    setShowDetailModal(true);
  };

  const handleUpdateStatus = async (quotationId, newStatus) => {
    try {
      await quotationAPI.updateStatus(quotationId, newStatus);
      fetchQuotations();
      setShowDetailModal(false);
      alert('Status updated successfully!');
    } catch (err) {
      alert('Failed to update status');
      console.error(err);
    }
  };

  const handleItemQuantityChange = (index, newQuantity) => {
    const updated = [...editedItems];
    updated[index].quantity = parseInt(newQuantity) || 0;
    updated[index].totalPrice = updated[index].quantity * updated[index].unitPrice;
    setEditedItems(updated);
  };

  const handleRemoveItem = (index) => {
    const updated = editedItems.filter((_, i) => i !== index);
    setEditedItems(updated);
  };

  const handleChargeChange = (field, value) => {
    setEditedCharges({
      ...editedCharges,
      [field]: parseFloat(value) || 0,
    });
  };

  const calculateTotal = () => {
    const subtotal = editedItems.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
    return subtotal + editedCharges.transportCharge + editedCharges.setupCharge;
  };

  const handleSaveEdit = async () => {
    try {
      const subtotal = editedItems.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
      const total = calculateTotal();

      await quotationAPI.updateQuotation(selectedQuotation._id, {
        items: editedItems,
        pricing: {
          subtotal,
          transportCharge: editedCharges.transportCharge,
          setupCharge: editedCharges.setupCharge,
          total,
        },
      });

      fetchQuotations();
      setEditMode(false);
      alert('Quotation updated successfully!');
    } catch (err) {
      alert('Failed to update quotation');
      console.error(err);
    }
  };

  const handleShareWhatsApp = (quotation) => {
    const customerPhone = quotation.customer?.phone?.replace(/\D/g, '');
    const message = `Hello ${quotation.customer?.name},\n\nYour quotation ${quotation.quotationId} is ready!\n\n*Event Details:*\nType: ${quotation.eventDetails?.type}\nGuests: ${quotation.eventDetails?.guestCount}\nDate: ${formatDate(quotation.eventDetails?.date)}\n\n*Total Amount:* ${formatCurrency(quotation.pricing?.total || 0)}\n\nPlease contact us for more details.\n\nDedunu Festival Goods Suppliers\n📞 0777202336`;
    
    const whatsappUrl = `https://wa.me/94${customerPhone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleShareEmail = (quotation) => {
    const subject = `Quotation ${quotation.quotationId} - Dedunu Festival`;
    const body = `Dear ${quotation.customer?.name},

Your quotation is ready!

Quotation ID: ${quotation.quotationId}

Event Details:
- Type: ${quotation.eventDetails?.type}
- Tier: ${quotation.eventDetails?.tier}
- Guest Count: ${quotation.eventDetails?.guestCount}
- Location: ${quotation.eventDetails?.location}
- Date: ${formatDate(quotation.eventDetails?.date)}

Items:
${quotation.items?.map(item => `- ${item.itemName} x ${item.quantity} = ${formatCurrency(item.totalPrice)}`).join('\n')}

Pricing Summary:
- Subtotal: ${formatCurrency(quotation.pricing?.subtotal || 0)}
- Transport Charge: ${formatCurrency(quotation.pricing?.transportCharge || 0)}
- Setup Charge: ${formatCurrency(quotation.pricing?.setupCharge || 0)}
- Total: ${formatCurrency(quotation.pricing?.total || 0)}

Please contact us for more details or to confirm the booking.

Best regards,
Dedunu Festival Goods Suppliers
Phone: 0777202336
Email: dedunufestival@gmail.com`;

    const mailtoUrl = `mailto:${quotation.customer?.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  };

  const filteredQuotations = quotations.filter((q) => {
    const matchesStatus = filters.status === 'all' || q.status === filters.status;
    const matchesSearch =
      q.quotationId?.toLowerCase().includes(filters.search.toLowerCase()) ||
      q.customer?.name?.toLowerCase().includes(filters.search.toLowerCase()) ||
      q.customer?.email?.toLowerCase().includes(filters.search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading quotations...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Quotations Management</h1>
        <div className="text-sm text-gray-600">
          Total: {filteredQuotations.length} quotations
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search
            </label>
            <input
              type="text"
              placeholder="Search by ID, name, or email..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="input-field"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="approved">Approved</option>
              <option value="sent">Sent</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="expired">Expired</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quotations Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quotation ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Event
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredQuotations.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                    No quotations found
                  </td>
                </tr>
              ) : (
                filteredQuotations.map((quotation) => (
                  <tr key={quotation._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {quotation.quotationId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {quotation.customer?.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {quotation.customer?.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {quotation.eventDetails?.type}
                      </div>
                      <div className="text-sm text-gray-500">
                        {quotation.eventDetails?.guestCount} guests
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(quotation.eventDetails?.date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {formatCurrency(quotation.pricing?.total || 0)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          statusColors[quotation.status] || statusColors.pending
                        }`}
                      >
                        {quotation.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => handleViewDetails(quotation)}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedQuotation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="text-xl font-bold">
                Quotation Details - {selectedQuotation.quotationId}
              </h3>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
              {/* Customer Info */}
              <div className="mb-6">
                <h4 className="font-semibold text-lg mb-3">Customer Information</h4>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Name</p>
                    <p className="font-medium">{selectedQuotation.customer?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-medium">{selectedQuotation.customer?.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Phone</p>
                    <p className="font-medium">{selectedQuotation.customer?.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">AI Confidence</p>
                    <p className="font-medium">{selectedQuotation.aiConfidenceScore}%</p>
                  </div>
                </div>
              </div>

              {/* Event Details */}
              <div className="mb-6">
                <h4 className="font-semibold text-lg mb-3">Event Details</h4>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Event Type</p>
                    <p className="font-medium">{selectedQuotation.eventDetails?.type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Tier</p>
                    <p className="font-medium">{selectedQuotation.eventDetails?.tier}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Guest Count</p>
                    <p className="font-medium">{selectedQuotation.eventDetails?.guestCount}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Location</p>
                    <p className="font-medium">{selectedQuotation.eventDetails?.location}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Event Date</p>
                    <p className="font-medium">
                      {formatDate(selectedQuotation.eventDetails?.date)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="font-semibold text-lg">Items</h4>
                  {!editMode && (
                    <button
                      onClick={() => setEditMode(true)}
                      className="text-sm bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
                    >
                      Edit Quotation
                    </button>
                  )}
                </div>
                <div className="bg-gray-50 rounded-lg overflow-hidden">
                  <table className="min-w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-700">
                          Item
                        </th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-700">
                          Quantity
                        </th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-700">
                          Unit Price
                        </th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-700">
                          Total
                        </th>
                        {editMode && (
                          <th className="px-4 py-2 text-right text-xs font-medium text-gray-700">
                            Action
                          </th>
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {editedItems.map((item, index) => (
                        <tr key={index} className="border-t border-gray-200">
                          <td className="px-4 py-2 text-sm">{item.itemName}</td>
                          <td className="px-4 py-2 text-sm text-right">
                            {editMode ? (
                              <input
                                type="number"
                                value={item.quantity}
                                onChange={(e) => handleItemQuantityChange(index, e.target.value)}
                                className="w-20 px-2 py-1 border rounded text-right"
                                min="1"
                              />
                            ) : (
                              item.quantity
                            )}
                          </td>
                          <td className="px-4 py-2 text-sm text-right">
                            {formatCurrency(item.unitPrice)}
                          </td>
                          <td className="px-4 py-2 text-sm text-right font-medium">
                            {formatCurrency(item.totalPrice)}
                          </td>
                          {editMode && (
                            <td className="px-4 py-2 text-sm text-right">
                              <button
                                onClick={() => handleRemoveItem(index)}
                                className="text-red-600 hover:text-red-800"
                              >
                                Remove
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pricing Summary */}
              <div className="mb-6">
                <h4 className="font-semibold text-lg mb-3">Pricing Summary</h4>
                <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-medium">
                      {formatCurrency(editedItems.reduce((sum, item) => sum + (item.totalPrice || 0), 0))}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Transport Charge:</span>
                    {editMode ? (
                      <input
                        type="number"
                        value={editedCharges.transportCharge}
                        onChange={(e) => handleChargeChange('transportCharge', e.target.value)}
                        className="w-32 px-2 py-1 border rounded text-right"
                        min="0"
                        step="100"
                      />
                    ) : (
                      <span className="font-medium">
                        {formatCurrency(editedCharges.transportCharge)}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Setup Charge:</span>
                    {editMode ? (
                      <input
                        type="number"
                        value={editedCharges.setupCharge}
                        onChange={(e) => handleChargeChange('setupCharge', e.target.value)}
                        className="w-32 px-2 py-1 border rounded text-right"
                        min="0"
                        step="100"
                      />
                    ) : (
                      <span className="font-medium">
                        {formatCurrency(editedCharges.setupCharge)}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-300">
                    <span className="font-semibold text-lg">Total:</span>
                    <span className="font-bold text-lg text-primary-600">
                      {formatCurrency(calculateTotal())}
                    </span>
                  </div>
                </div>
                {editMode && (
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={handleSaveEdit}
                      className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={() => {
                        setEditMode(false);
                        setEditedItems(selectedQuotation.items || []);
                        setEditedCharges({
                          transportCharge: selectedQuotation.pricing?.transportCharge || 0,
                          setupCharge: selectedQuotation.pricing?.setupCharge || 0,
                        });
                      }}
                      className="flex-1 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {/* Customer Notes */}
              {selectedQuotation.customerNotes && (
                <div className="mb-6">
                  <h4 className="font-semibold text-lg mb-3">Customer Notes</h4>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-700">{selectedQuotation.customerNotes}</p>
                  </div>
                </div>
              )}

              {/* Status Update */}
              <div className="mb-6">
                <h4 className="font-semibold text-lg mb-3">Update Status</h4>
                <div className="flex gap-2 flex-wrap">
                  {['pending', 'reviewed', 'approved', 'sent', 'accepted', 'rejected'].map(
                    (status) => (
                      <button
                        key={status}
                        onClick={() => handleUpdateStatus(selectedQuotation._id, status)}
                        disabled={selectedQuotation.status === status}
                        className={`px-4 py-2 rounded-lg text-sm font-medium ${
                          selectedQuotation.status === status
                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            : 'bg-primary-600 text-white hover:bg-primary-700'
                        }`}
                      >
                        Mark as {status.charAt(0).toUpperCase() + status.slice(1)}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Share Options */}
              <div className="mb-6">
                <h4 className="font-semibold text-lg mb-3">Share Quotation</h4>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleShareWhatsApp(selectedQuotation)}
                    className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
                  >
                    <span className="text-xl">📱</span>
                    <span>Share via WhatsApp</span>
                  </button>
                  <button
                    onClick={() => handleShareEmail(selectedQuotation)}
                    className="flex-1 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
                  >
                    <span className="text-xl">📧</span>
                    <span>Share via Email</span>
                  </button>
                </div>
                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">
                    <strong>Company Contact:</strong> 0777202336
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Email:</strong> dedunufestival@gmail.com
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t bg-gray-50">
              <button
                onClick={() => setShowDetailModal(false)}
                className="btn-secondary w-full"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminQuotations;
