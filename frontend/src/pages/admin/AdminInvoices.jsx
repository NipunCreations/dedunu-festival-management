import React, { useState, useEffect, useRef } from 'react';
import { inventoryAPI } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';

const AdminInvoices = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showItemsModal, setShowItemsModal] = useState(false);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [invoiceData, setInvoiceData] = useState({
    customer: {
      name: '',
      company: '',
      address: '',
      phone: '',
      email: '',
    },
    transportCharge: 0,
    setupCharge: 0,
    discount: 0,
    advancePaid: 0,
    dueDate: '',
    notes: '',
  });

  const invoiceRef = useRef();

  useEffect(() => {
    if (showItemsModal) {
      fetchInventoryItems();
    }
  }, [showItemsModal]);

  const fetchInventoryItems = async () => {
    try {
      const response = await inventoryAPI.getAll();
      setInventoryItems(response.data.items || []);
    } catch (err) {
      console.error('Failed to load inventory:', err);
    }
  };

  const handleAddItem = (item) => {
    const existingItem = selectedItems.find((i) => i.skuId === item.skuId);
    if (existingItem) {
      alert('Item already added!');
      return;
    }

    setSelectedItems([
      ...selectedItems,
      {
        skuId: item.skuId,
        itemName: item.itemName,
        unitPrice: item.unitPrice,
        quantity: 1,
        totalPrice: item.unitPrice,
      },
    ]);
    setShowItemsModal(false);
    setSearchQuery('');
  };

  const handleQuantityChange = (index, quantity) => {
    const updatedItems = [...selectedItems];
    updatedItems[index].quantity = parseInt(quantity) || 1;
    updatedItems[index].totalPrice = updatedItems[index].quantity * updatedItems[index].unitPrice;
    setSelectedItems(updatedItems);
  };

  const handleRemoveItem = (index) => {
    setSelectedItems(selectedItems.filter((_, i) => i !== index));
  };

  const calculateTotals = () => {
    const subtotal = selectedItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const transportCharge = parseFloat(invoiceData.transportCharge) || 0;
    const setupCharge = parseFloat(invoiceData.setupCharge) || 0;
    const discount = parseFloat(invoiceData.discount) || 0;
    const total = subtotal + transportCharge + setupCharge - discount;
    const advancePaid = parseFloat(invoiceData.advancePaid) || 0;
    const balanceDue = total - advancePaid;

    return { subtotal, transportCharge, setupCharge, discount, total, advancePaid, balanceDue };
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('customer.')) {
      const field = name.split('.')[1];
      setInvoiceData({
        ...invoiceData,
        customer: { ...invoiceData.customer, [field]: value },
      });
    } else {
      setInvoiceData({ ...invoiceData, [name]: value });
    }
  };

  const handleDownloadPDF = () => {
    const printWindow = window.open('', '_blank');
    const totals = calculateTotals();
    
    const invoiceHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Invoice</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; padding: 40px; }
          .header { text-align: center; margin-bottom: 30px; }
          .logo { margin-bottom: 10px; }
          .logo img { height: 80px; width: auto; }
          .company-name { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
          .company-details { font-size: 12px; color: #666; }
          .invoice-title { text-align: center; font-size: 28px; font-weight: bold; margin: 30px 0; border-top: 2px solid #000; border-bottom: 2px solid #000; padding: 10px 0; }
          .info-section { display: flex; justify-content: space-between; margin-bottom: 30px; }
          .info-block { flex: 1; }
          .info-block h3 { font-size: 14px; margin-bottom: 10px; color: #333; }
          .info-block p { font-size: 12px; margin: 5px 0; color: #666; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          th { background-color: #f5f5f5; padding: 12px; text-align: left; font-size: 12px; border-bottom: 2px solid #000; }
          td { padding: 10px 12px; font-size: 12px; border-bottom: 1px solid #ddd; }
          .text-right { text-align: right; }
          .totals-section { margin-left: auto; width: 350px; }
          .totals-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 12px; }
          .totals-row.subtotal { border-top: 1px solid #ddd; }
          .totals-row.total { border-top: 2px solid #000; font-weight: bold; font-size: 14px; padding-top: 12px; margin-top: 8px; }
          .totals-row.balance { background-color: #f5f5f5; padding: 12px; margin-top: 5px; font-weight: bold; font-size: 14px; }
          .notes { margin-top: 30px; padding: 15px; background-color: #f9f9f9; border-left: 3px solid #ff6b00; }
          .notes h3 { font-size: 14px; margin-bottom: 8px; }
          .notes p { font-size: 12px; color: #666; }
          .footer { margin-top: 50px; text-align: center; font-size: 11px; color: #666; padding-top: 20px; border-top: 1px solid #ddd; }
          .signature { margin-top: 60px; }
          .signature-line { border-top: 1px solid #000; width: 200px; margin: 0 auto; padding-top: 5px; text-align: center; }
          @media print {
            body { padding: 20px; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">
            <img src="/dedunu-logo.png" alt="Dedunu Festival Logo" />
          </div>
          <div class="company-name">DEDUNU FESTIVAL GOODS SUPPLIERS</div>
          <div class="company-details">
            No. 110/A, Convent Road, Palangathure, Kochchikade<br>
            Tel: 031-2275437, 0777-202336
          </div>
        </div>

        <div class="invoice-title">INVOICE</div>

        <div class="info-section">
          <div class="info-block">
            <h3>Bill To:</h3>
            <p><strong>${invoiceData.customer.name}</strong></p>
            ${invoiceData.customer.company ? `<p>${invoiceData.customer.company}</p>` : ''}
            ${invoiceData.customer.address ? `<p>${invoiceData.customer.address}</p>` : ''}
            <p>${invoiceData.customer.phone}</p>
            <p>${invoiceData.customer.email}</p>
          </div>
          <div class="info-block" style="text-align: right;">
            <p><strong>Date:</strong> ${formatDate(new Date())}</p>
            ${invoiceData.dueDate ? `<p><strong>Due Date:</strong> ${formatDate(invoiceData.dueDate)}</p>` : ''}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>SKU</th>
              <th class="text-right">Quantity</th>
              <th class="text-right">Unit Price</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${selectedItems.map(item => `
              <tr>
                <td>${item.itemName}</td>
                <td>${item.skuId}</td>
                <td class="text-right">${item.quantity}</td>
                <td class="text-right">${formatCurrency(item.unitPrice)}</td>
                <td class="text-right">${formatCurrency(item.totalPrice)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="totals-section">
          <div class="totals-row subtotal">
            <span>Subtotal:</span>
            <span>${formatCurrency(totals.subtotal)}</span>
          </div>
          ${totals.transportCharge > 0 ? `
            <div class="totals-row">
              <span>Transport Charge:</span>
              <span>${formatCurrency(totals.transportCharge)}</span>
            </div>
          ` : ''}
          ${totals.setupCharge > 0 ? `
            <div class="totals-row">
              <span>Setup Charge:</span>
              <span>${formatCurrency(totals.setupCharge)}</span>
            </div>
          ` : ''}
          ${totals.discount > 0 ? `
            <div class="totals-row">
              <span>Discount:</span>
              <span>-${formatCurrency(totals.discount)}</span>
            </div>
          ` : ''}
          <div class="totals-row total">
            <span>Total Amount:</span>
            <span>${formatCurrency(totals.total)}</span>
          </div>
          ${totals.advancePaid > 0 ? `
            <div class="totals-row">
              <span>Advance Paid:</span>
              <span>-${formatCurrency(totals.advancePaid)}</span>
            </div>
            <div class="totals-row balance">
              <span>Balance Due:</span>
              <span>${formatCurrency(totals.balanceDue)}</span>
            </div>
          ` : ''}
        </div>

        ${invoiceData.notes ? `
          <div class="notes">
            <h3>Notes:</h3>
            <p>${invoiceData.notes}</p>
          </div>
        ` : ''}

        <div class="signature">
          <p style="text-align: center; margin-bottom: 50px;">Thanking you,<br>Yours faithfully,</p>
          <div class="signature-line">
            <strong>W.C.N. Fernando</strong><br>
            Managing Director
          </div>
        </div>

        <div class="footer">
          This is a computer generated invoice. For any queries, please contact us at the above phone numbers.
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
  };

  const filteredItems = inventoryItems.filter(
    (item) =>
      item.itemName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.skuId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totals = calculateTotals();

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Invoice Generator</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary"
        >
          + Create New Invoice
        </button>
      </div>

      {/* Empty State */}
      <div className="card text-center py-12">
        <div className="text-6xl mb-4">📄</div>
        <h2 className="text-xl font-semibold mb-2">Create Your First Invoice</h2>
        <p className="text-gray-600 mb-6">
          Generate professional invoices with automatic calculations and PDF export
        </p>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary"
        >
          + Create New Invoice
        </button>
      </div>

      {/* Create Invoice Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="text-xl font-bold">Create Invoice</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
              {/* Customer Information */}
              <div className="mb-6">
                <h4 className="text-lg font-semibold mb-4">Customer Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      name="customer.name"
                      value={invoiceData.customer.name}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Company Name
                    </label>
                    <input
                      type="text"
                      name="customer.company"
                      value={invoiceData.customer.company}
                      onChange={handleInputChange}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone *
                    </label>
                    <input
                      type="tel"
                      name="customer.phone"
                      value={invoiceData.customer.phone}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      name="customer.email"
                      value={invoiceData.customer.email}
                      onChange={handleInputChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Address
                    </label>
                    <input
                      type="text"
                      name="customer.address"
                      value={invoiceData.customer.address}
                      onChange={handleInputChange}
                      className="input-field"
                    />
                  </div>
                </div>
              </div>

              {/* Items Section */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-lg font-semibold">Items</h4>
                  <button
                    onClick={() => setShowItemsModal(true)}
                    className="btn-secondary"
                  >
                    + Add Item
                  </button>
                </div>

                {selectedItems.length === 0 ? (
                  <div className="text-center py-8 bg-gray-50 rounded-lg">
                    <p className="text-gray-500">No items added yet</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            Item
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            SKU
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            Unit Price
                          </th>
                          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                            Quantity
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            Total
                          </th>
                          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {selectedItems.map((item, index) => (
                          <tr key={index}>
                            <td className="px-4 py-3 text-sm">{item.itemName}</td>
                            <td className="px-4 py-3 text-sm text-gray-500">{item.skuId}</td>
                            <td className="px-4 py-3 text-sm text-right">
                              {formatCurrency(item.unitPrice)}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <input
                                type="number"
                                value={item.quantity}
                                onChange={(e) => handleQuantityChange(index, e.target.value)}
                                className="w-20 px-2 py-1 border rounded text-center"
                                min="1"
                              />
                            </td>
                            <td className="px-4 py-3 text-sm text-right font-semibold">
                              {formatCurrency(item.totalPrice)}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                onClick={() => handleRemoveItem(index)}
                                className="text-red-600 hover:text-red-900"
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Additional Charges */}
              <div className="mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Transport Charge
                  </label>
                  <input
                    type="number"
                    name="transportCharge"
                    value={invoiceData.transportCharge}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Setup Charge
                  </label>
                  <input
                    type="number"
                    name="setupCharge"
                    value={invoiceData.setupCharge}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Discount
                  </label>
                  <input
                    type="number"
                    name="discount"
                    value={invoiceData.discount}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Advance Paid
                  </label>
                  <input
                    type="number"
                    name="advancePaid"
                    value={invoiceData.advancePaid}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>

              {/* Due Date and Notes */}
              <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Due Date
                  </label>
                  <input
                    type="date"
                    name="dueDate"
                    value={invoiceData.dueDate}
                    onChange={handleInputChange}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes
                  </label>
                  <input
                    type="text"
                    name="notes"
                    value={invoiceData.notes}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="Any additional notes..."
                  />
                </div>
              </div>

              {/* Totals Summary */}
              {selectedItems.length > 0 && (
                <div className="bg-gray-50 p-6 rounded-lg">
                  <div className="max-w-md ml-auto space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal:</span>
                      <span className="font-semibold">{formatCurrency(totals.subtotal)}</span>
                    </div>
                    {totals.transportCharge > 0 && (
                      <div className="flex justify-between text-sm">
                        <span>Transport Charge:</span>
                        <span>{formatCurrency(totals.transportCharge)}</span>
                      </div>
                    )}
                    {totals.setupCharge > 0 && (
                      <div className="flex justify-between text-sm">
                        <span>Setup Charge:</span>
                        <span>{formatCurrency(totals.setupCharge)}</span>
                      </div>
                    )}
                    {totals.discount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Discount:</span>
                        <span>-{formatCurrency(totals.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>Total:</span>
                      <span>{formatCurrency(totals.total)}</span>
                    </div>
                    {totals.advancePaid > 0 && (
                      <>
                        <div className="flex justify-between text-sm">
                          <span>Advance Paid:</span>
                          <span>-{formatCurrency(totals.advancePaid)}</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold text-orange-600 border-t pt-2">
                          <span>Balance Due:</span>
                          <span>{formatCurrency(totals.balanceDue)}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t flex gap-3">
              <button
                onClick={handleDownloadPDF}
                disabled={selectedItems.length === 0 || !invoiceData.customer.name}
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Download PDF
              </button>
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Items Modal */}
      {showItemsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="text-xl font-bold">Add Item</h3>
              <button
                onClick={() => {
                  setShowItemsModal(false);
                  setSearchQuery('');
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              <input
                type="text"
                placeholder="Search items by name or SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field mb-4"
              />

              <div className="overflow-y-auto max-h-[50vh]">
                {filteredItems.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No items found
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
                    {filteredItems.map((item) => (
                      <div
                        key={item._id}
                        className="border rounded-lg p-4 hover:bg-gray-50 flex justify-between items-center"
                      >
                        <div>
                          <h4 className="font-semibold">{item.itemName}</h4>
                          <p className="text-sm text-gray-500">SKU: {item.skuId}</p>
                          <p className="text-sm text-gray-500">
                            Category: {item.mainCategory} | Tier: {item.serviceTier}
                          </p>
                          <p className="text-lg font-semibold text-primary-600 mt-1">
                            {formatCurrency(item.unitPrice)}
                            {item.priceType === 'per_sqft' && ' /sqft'}
                          </p>
                        </div>
                        <button
                          onClick={() => handleAddItem(item)}
                          className="btn-primary"
                        >
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInvoices;
