import React, { useState } from 'react';
import { quotationAPI, inventoryAPI } from '../../services/api';
import { formatCurrency, formatDate, getWhatsAppLink } from '../../utils/formatters';

const QuotationPage = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [availableItems, setAvailableItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Form Data
  const [formData, setFormData] = useState({
    eventType: '',
    eventTier: '',
    guestCount: '',
    eventLocation: '',
    eventDate: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    additionalNotes: '',
  });

  // AI Prediction Results
  const [prediction, setPrediction] = useState(null);
  const [editedItems, setEditedItems] = useState([]);
  const [quotationId, setQuotationId] = useState('');

  const eventTypes = ['Wedding', 'Corporate Event', 'Birthday', 'Festival', 'Funeral', 'Musical Show', 'DJ Party', 'Engagement', 'School Event', 'Hotel Event', 'Other'];
  const eventTiers = ['Economy', 'Standard', 'Premium', 'Luxury'];
  const eventLocations = ['Indoor', 'Outdoor', 'Both'];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setError('');
  };

  const validateStep1 = () => {
    if (!formData.eventType) return 'Please select an event type';
    if (!formData.eventTier) return 'Please select an event tier';
    if (!formData.guestCount || formData.guestCount < 1) return 'Please enter a valid guest count';
    if (!formData.eventLocation) return 'Please select an event location';
    if (!formData.eventDate) return 'Please select an event date';
    return null;
  };

  const handlePrediction = async () => {
    const validationError = validateStep1();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await quotationAPI.predict({
        eventType: formData.eventType,
        tier: formData.eventTier.toLowerCase(),
        guestCount: parseInt(formData.guestCount),
        location: formData.eventLocation.toLowerCase(),
        date: formData.eventDate,
      });

      const predictionData = response.data.prediction || response.data;
      setPrediction(predictionData);
      setEditedItems(predictionData.items || []);
      setCurrentStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate quotation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleItemQuantityChange = (index, newQuantity) => {
    const updatedItems = [...editedItems];
    updatedItems[index].quantity = parseInt(newQuantity) || 0;
    updatedItems[index].totalPrice = updatedItems[index].quantity * updatedItems[index].unitPrice;
    setEditedItems(updatedItems);
    recalculateTotals();
  };

  const handleRemoveItem = (index) => {
    const updatedItems = editedItems.filter((_, i) => i !== index);
    setEditedItems(updatedItems);
    recalculateTotals();
  };

  const recalculateTotals = () => {
    const subtotal = editedItems.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
    const transport = prediction?.pricing?.transportCost || 0;
    const setup = prediction?.pricing?.setupCost || 0;
    const total = subtotal + transport + setup;

    setPrediction({
      ...prediction,
      pricing: {
        ...prediction.pricing,
        subtotal,
        total,
      },
    });
  };

  const loadAvailableItems = async () => {
    try {
      const response = await inventoryAPI.getAll({ status: 'Available' });
      setAvailableItems(response.data.items || []);
      setSelectedCategory('all');
      setShowAddItemModal(true);
    } catch (err) {
      console.error('Failed to load items:', err);
    }
  };

  const handleAddItem = (item) => {
    const itemSku = item.skuId || item.sku;
    const itemPrice = item.unitPrice || item.sellingPrice || 0;
    const existingIndex = editedItems.findIndex((i) => i.skuId === itemSku);
    
    if (existingIndex >= 0) {
      // Increase quantity if already exists
      const updatedItems = [...editedItems];
      updatedItems[existingIndex].quantity += 1;
      updatedItems[existingIndex].totalPrice = 
        updatedItems[existingIndex].quantity * updatedItems[existingIndex].unitPrice;
      setEditedItems(updatedItems);
    } else {
      // Add new item
      const newItem = {
        skuId: itemSku,
        itemName: item.itemName,
        quantity: 1,
        unitPrice: itemPrice,
        totalPrice: itemPrice,
      };
      setEditedItems([...editedItems, newItem]);
    }
    
    recalculateTotals();
    setShowAddItemModal(false);
  };

  const validateStep3 = () => {
    if (!formData.customerName) return 'Please enter your name';
    if (!formData.customerEmail) return 'Please enter your email';
    if (!formData.customerPhone) return 'Please enter your phone number';
    return null;
  };

  const handleSubmitQuotation = async () => {
    const validationError = validateStep3();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Calculate current totals
      const subtotal = editedItems.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
      const transportCost = prediction?.pricing?.transportCost || 0;
      const setupCost = prediction?.pricing?.setupCost || 0;
      const total = subtotal + transportCost + setupCost;

      // Map tier to match backend enum values
      const tierMapping = {
        'Economy': 'Normal',
        'Standard': 'Normal',
        'Premium': 'Luxury',
        'Luxury': 'Luxury'
      };

      const quotationData = {
        customer: {
          name: formData.customerName,
          email: formData.customerEmail,
          phone: formData.customerPhone,
        },
        eventDetails: {
          type: formData.eventType,
          tier: tierMapping[formData.eventTier] || 'Normal',
          guestCount: parseInt(formData.guestCount),
          location: formData.eventLocation,
          date: formData.eventDate,
        },
        items: editedItems.map(item => ({
          skuId: item.skuId || item.itemId,
          itemName: item.itemName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
        })),
        pricing: {
          subtotal,
          transportCharge: transportCost,
          setupCharge: setupCost,
          total,
        },
        aiPredicted: true,
        aiConfidenceScore: prediction?.confidence || 0,
        customerNotes: formData.additionalNotes,
      };

      const response = await quotationAPI.submit(quotationData);
      setQuotationId(response.data.quotation.quotationId);
      setCurrentStep(4);
    } catch (err) {
      console.error('Quotation submission error:', err);
      console.error('Error response:', err.response?.data);
      console.error('Quotation data sent:', quotationData);
      
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error || 
                          'Failed to submit quotation. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setCurrentStep(1);
    setFormData({
      eventType: '',
      eventTier: '',
      guestCount: '',
      eventLocation: '',
      eventDate: '',
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      additionalNotes: '',
    });
    setPrediction(null);
    setEditedItems([]);
    setQuotationId('');
    setError('');
  };

  const getWhatsAppMessage = () => {
    return `Hello! I've received quotation ${quotationId} for my ${formData.eventType} event with ${formData.guestCount} guests. I would like to discuss the details.`;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container-custom max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            AI-Powered Quotation Generator
          </h1>
          <p className="text-lg text-gray-600">
            Get instant, accurate pricing for your event in minutes
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {['Event Details', 'Review Items', 'Contact Info', 'Confirmation'].map((step, index) => (
              <div key={index} className="flex-1">
                <div className="flex items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                      currentStep > index + 1
                        ? 'bg-green-500 text-white'
                        : currentStep === index + 1
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-300 text-gray-600'
                    }`}
                  >
                    {currentStep > index + 1 ? '✓' : index + 1}
                  </div>
                  {index < 3 && (
                    <div
                      className={`flex-1 h-1 mx-2 ${
                        currentStep > index + 1 ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                    ></div>
                  )}
                </div>
                <p className="text-xs mt-2 text-center hidden md:block">{step}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Step 1: Event Details */}
        {currentStep === 1 && (
          <div className="card">
            <h2 className="text-2xl font-bold mb-6">Event Details</h2>
            
            <div className="space-y-6">
              <div>
                <label className="input-label">Event Type *</label>
                <select
                  name="eventType"
                  value={formData.eventType}
                  onChange={handleInputChange}
                  className="select-field"
                >
                  <option value="">Select event type</option>
                  {eventTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="input-label">Event Tier *</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {eventTiers.map((tier) => (
                    <label
                      key={tier}
                      className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                        formData.eventTier === tier
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-gray-300 hover:border-primary-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="eventTier"
                        value={tier}
                        checked={formData.eventTier === tier}
                        onChange={handleInputChange}
                        className="hidden"
                      />
                      <div className="text-center font-semibold">{tier}</div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="input-label">Number of Guests *</label>
                <input
                  type="number"
                  name="guestCount"
                  value={formData.guestCount}
                  onChange={handleInputChange}
                  placeholder="Enter number of guests"
                  min="1"
                  className="input-field"
                />
              </div>

              <div>
                <label className="input-label">Event Location *</label>
                <div className="grid grid-cols-3 gap-3">
                  {eventLocations.map((location) => (
                    <label
                      key={location}
                      className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                        formData.eventLocation === location
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-gray-300 hover:border-primary-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="eventLocation"
                        value={location}
                        checked={formData.eventLocation === location}
                        onChange={handleInputChange}
                        className="hidden"
                      />
                      <div className="text-center font-semibold">{location}</div>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="input-label">Event Date *</label>
                <input
                  type="date"
                  name="eventDate"
                  value={formData.eventDate}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                  className="input-field"
                />
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <button
                onClick={handlePrediction}
                disabled={loading}
                className="btn-primary px-8 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="spinner"></span>
                    Analyzing...
                  </span>
                ) : (
                  'Generate AI Quotation ✨'
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Review AI Prediction */}
        {currentStep === 2 && prediction && (
          <div className="space-y-6">
            {/* Confidence Score */}
            <div className="card bg-gradient-to-r from-primary-50 to-gold-50 border-2 border-primary-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">AI Analysis Complete</h3>
                  <p className="text-gray-600">Based on {formData.eventType} • {formData.guestCount} guests • {formData.eventTier} tier</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary-600">{prediction.confidence}%</div>
                  <div className="text-sm text-gray-600">Confidence</div>
                </div>
              </div>
              {prediction.isPeakSeason && (
                <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-sm text-yellow-800">
                    ⚠️ Peak season detected - Higher demand may affect availability
                  </p>
                </div>
              )}
            </div>

            {/* Items Table */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold">Recommended Items</h3>
                <button
                  onClick={loadAvailableItems}
                  className="btn-outline text-sm py-2 px-4"
                >
                  + Add More Items
                </button>
              </div>

              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th className="table-header">Item</th>
                      <th className="table-header">Quantity</th>
                      <th className="table-header">Unit Price</th>
                      <th className="table-header">Total</th>
                      <th className="table-header">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {editedItems.map((item, index) => (
                      <tr key={index}>
                        <td className="table-cell font-medium">{item.itemName}</td>
                        <td className="table-cell">
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => handleItemQuantityChange(index, e.target.value)}
                            min="0"
                            className="w-20 px-2 py-1 border border-gray-300 rounded"
                          />
                        </td>
                        <td className="table-cell">{formatCurrency(item.unitPrice)}</td>
                        <td className="table-cell font-semibold">{formatCurrency(item.totalPrice)}</td>
                        <td className="table-cell">
                          <button
                            onClick={() => handleRemoveItem(index)}
                            className="text-red-600 hover:text-red-800 font-medium"
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pricing Summary */}
              <div className="mt-6 bg-gray-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(prediction?.pricing?.subtotal || 0)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Transport Cost:</span>
                  <span>{formatCurrency(prediction?.pricing?.transportCost || 0)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Setup & Collection:</span>
                  <span>{formatCurrency(prediction?.pricing?.setupCost || 0)}</span>
                </div>
                <div className="border-t border-gray-300 pt-2 mt-2 flex justify-between text-xl font-bold text-gray-900">
                  <span>Total Amount:</span>
                  <span className="text-primary-600">{formatCurrency(prediction?.pricing?.total || 0)}</span>
                </div>
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between">
              <button onClick={() => setCurrentStep(1)} className="btn-secondary">
                ← Back
              </button>
              <button onClick={() => setCurrentStep(3)} className="btn-primary">
                Continue to Contact Info →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Contact Information */}
        {currentStep === 3 && (
          <div className="card">
            <h2 className="text-2xl font-bold mb-6">Your Contact Information</h2>
            
            <div className="space-y-6">
              <div>
                <label className="input-label">Full Name *</label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                  className="input-field"
                />
              </div>

              <div>
                <label className="input-label">Email Address *</label>
                <input
                  type="email"
                  name="customerEmail"
                  value={formData.customerEmail}
                  onChange={handleInputChange}
                  placeholder="your.email@example.com"
                  className="input-field"
                />
              </div>

              <div>
                <label className="input-label">Phone Number *</label>
                <input
                  type="tel"
                  name="customerPhone"
                  value={formData.customerPhone}
                  onChange={handleInputChange}
                  placeholder="0777-202336"
                  className="input-field"
                />
              </div>

              <div>
                <label className="input-label">Additional Notes (Optional)</label>
                <textarea
                  name="additionalNotes"
                  value={formData.additionalNotes}
                  onChange={handleInputChange}
                  placeholder="Any special requests or additional information..."
                  rows="4"
                  className="input-field"
                ></textarea>
              </div>
            </div>

            <div className="mt-8 flex justify-between">
              <button onClick={() => setCurrentStep(2)} className="btn-secondary">
                ← Back
              </button>
              <button
                onClick={handleSubmitQuotation}
                disabled={loading}
                className="btn-primary px-8 disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="spinner"></span>
                    Submitting...
                  </span>
                ) : (
                  'Submit Quotation'
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Confirmation */}
        {currentStep === 4 && (
          <div className="card text-center">
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-3xl font-bold text-green-600 mb-2">Quotation Submitted!</h2>
            <p className="text-lg text-gray-600 mb-6">
              Your quotation has been successfully generated and submitted.
            </p>

            <div className="bg-primary-50 border-2 border-primary-200 rounded-lg p-6 mb-6">
              <p className="text-sm text-gray-600 mb-2">Your Quotation Number</p>
              <p className="text-3xl font-bold text-primary-600">{quotationId}</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
              <h3 className="font-bold mb-3">Quotation Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Event:</span>
                  <span className="font-medium">{formData.eventType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date:</span>
                  <span className="font-medium">{formatDate(formData.eventDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Guests:</span>
                  <span className="font-medium">{formData.guestCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Amount:</span>
                  <span className="font-bold text-primary-600">{formatCurrency(prediction?.pricing?.total)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <a
                href={getWhatsAppLink('94777202336', getWhatsAppMessage())}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-full block"
              >
                💬 Contact Us on WhatsApp
              </a>
              <button onClick={handleReset} className="btn-outline w-full">
                Request Another Quotation
              </button>
            </div>

            <p className="text-sm text-gray-500 mt-6">
              We'll contact you within 24 hours to confirm the details.
            </p>
          </div>
        )}

        {/* Add Item Modal */}
        {showAddItemModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
              <div className="p-6 border-b flex items-center justify-between">
                <h3 className="text-xl font-bold">Add Items</h3>
                <button
                  onClick={() => setShowAddItemModal(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>
              
              {/* Category Filter */}
              <div className="px-6 py-3 border-b bg-gray-50">
                <div className="flex gap-2 overflow-x-auto">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === 'all'
                        ? 'bg-primary-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    All Items
                  </button>
                  {['Furniture', 'Marquee', 'Stage', 'Glassware', 'Dineware', 'Cutlery', 'Linen', 'Catering', 'Other'].map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                        selectedCategory === category
                          ? 'bg-primary-600 text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[60vh]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {availableItems
                    .filter(item => selectedCategory === 'all' || item.mainCategory === selectedCategory)
                    .map((item) => (
                    <div key={item._id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <h4 className="font-semibold mb-1">{item.itemName}</h4>
                      <p className="text-sm text-gray-600 mb-2">{item.mainCategory}</p>
                      <p className="text-lg font-bold text-primary-600 mb-3">
                        {formatCurrency(item.unitPrice || item.sellingPrice || 0)} / {item.priceType || 'day'}
                      </p>
                      <button
                        onClick={() => handleAddItem(item)}
                        className="btn-primary w-full text-sm py-2"
                      >
                        Add to Quotation
                      </button>
                    </div>
                  ))}
                </div>
                {availableItems.filter(item => selectedCategory === 'all' || item.mainCategory === selectedCategory).length === 0 && (
                  <p className="text-center text-gray-500 py-8">
                    No items found in this category
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuotationPage;
