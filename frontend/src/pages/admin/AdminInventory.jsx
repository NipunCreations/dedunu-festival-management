import React, { useState, useEffect } from 'react';
import { inventoryAPI } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

const AdminInventory = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDamageModal, setShowDamageModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [filters, setFilters] = useState({
    category: 'all',
    search: '',
  });

  const [formData, setFormData] = useState({
    skuId: '',
    itemName: '',
    mainCategory: 'Furniture',
    serviceTier: 'Normal',
    unitPrice: '',
    priceType: 'fixed',
    stockCount: '',
    description: '',
    aiTags: '',
    imageUrl: '',
  });

  const [damageData, setDamageData] = useState({
    damageCount: '',
    reason: '',
  });

  const categories = ['Furniture', 'Marquee', 'Stage', 'Glassware', 'Dineware', 'Cutlery', 'Linen', 'Catering', 'Other'];

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const response = await inventoryAPI.getAll();
      setItems(response.data.items || []);
      setError('');
    } catch (err) {
      setError('Failed to load inventory');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      const itemData = {
        ...formData,
        unitPrice: parseFloat(formData.unitPrice),
        stockCount: parseInt(formData.stockCount),
        aiTags: formData.aiTags.split(',').map(tag => tag.trim()).filter(tag => tag),
        images: formData.imageUrl ? [formData.imageUrl] : [],
      };
      delete itemData.imageUrl; // Remove the temporary field

      await inventoryAPI.create(itemData);
      fetchItems();
      setShowAddModal(false);
      resetForm();
      alert('Item added successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add item');
      console.error(err);
    }
  };

  const handleEditItem = async (e) => {
    e.preventDefault();
    try {
      const itemData = {
        ...formData,
        unitPrice: parseFloat(formData.unitPrice),
        stockCount: parseInt(formData.stockCount),
        aiTags: formData.aiTags.split(',').map(tag => tag.trim()).filter(tag => tag),
        images: formData.imageUrl ? [formData.imageUrl] : [],
      };
      delete itemData.imageUrl; // Remove the temporary field

      await inventoryAPI.update(selectedItem._id, itemData);
      fetchItems();
      setShowEditModal(false);
      resetForm();
      alert('Item updated successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update item');
      console.error(err);
    }
  };

  const handleDamageReport = async (e) => {
    e.preventDefault();
    try {
      const damageCount = parseInt(damageData.damageCount);
      const newStock = selectedItem.stockCount - damageCount;

      if (newStock < 0) {
        alert('Damage count cannot exceed current stock!');
        return;
      }

      await inventoryAPI.update(selectedItem._id, {
        stockCount: newStock,
      });

      fetchItems();
      setShowDamageModal(false);
      setDamageData({ damageCount: '', reason: '' });
      alert(`Reduced ${damageCount} items from stock due to damage.`);
    } catch (err) {
      alert('Failed to update stock');
      console.error(err);
    }
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    setFormData({
      skuId: item.skuId,
      itemName: item.itemName,
      mainCategory: item.mainCategory,
      serviceTier: item.serviceTier,
      unitPrice: item.unitPrice.toString(),
      priceType: item.priceType,
      stockCount: item.stockCount.toString(),
      description: item.description || '',
      aiTags: item.aiTags?.join(', ') || '',
      imageUrl: item.images?.[0] || '',
    });
    setShowEditModal(true);
  };

  const handleDamage = (item) => {
    setSelectedItem(item);
    setDamageData({ damageCount: '', reason: '' });
    setShowDamageModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    try {
      await inventoryAPI.delete(id);
      fetchItems();
      alert('Item deleted successfully!');
    } catch (err) {
      alert('Failed to delete item');
      console.error(err);
    }
  };

  const resetForm = () => {
    setFormData({
      skuId: '',
      itemName: '',
      mainCategory: 'Furniture',
      serviceTier: 'Normal',
      unitPrice: '',
      priceType: 'fixed',
      stockCount: '',
      description: '',
      aiTags: '',
      imageUrl: '',
    });
    setSelectedItem(null);
  };

  const filteredItems = items.filter((item) => {
    const matchesCategory = filters.category === 'all' || item.mainCategory === filters.category;
    const matchesSearch =
      item.itemName?.toLowerCase().includes(filters.search.toLowerCase()) ||
      item.skuId?.toLowerCase().includes(filters.search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading inventory...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Inventory Management</h1>
        <button
          onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}
          className="btn-primary"
        >
          + Add New Item
        </button>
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
              placeholder="Search by name or SKU..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="input-field"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Image
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  SKU
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Item Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Unit Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
                    No items found
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {item.images && item.images.length > 0 ? (
                        <img
                          src={item.images[0]}
                          alt={item.itemName}
                          className="w-12 h-12 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.skuId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.itemName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.mainCategory}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.serviceTier}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(item.unitPrice)}
                      {item.priceType === 'per_sqft' && ' /sqft'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          item.stockCount === 0
                            ? 'bg-red-100 text-red-800'
                            : item.stockCount < 10
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {item.stockCount}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="text-primary-600 hover:text-primary-900"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDamage(item)}
                        className="text-orange-600 hover:text-orange-900"
                      >
                        Damage
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="text-xl font-bold">Add New Item</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddItem} className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    SKU ID *
                  </label>
                  <input
                    type="text"
                    name="skuId"
                    value={formData.skuId}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    name="itemName"
                    value={formData.itemName}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    name="mainCategory"
                    value={formData.mainCategory}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Service Tier *
                  </label>
                  <select
                    name="serviceTier"
                    value={formData.serviceTier}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    <option value="Normal">Normal</option>
                    <option value="Luxury">Luxury</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Unit Price *
                  </label>
                  <input
                    type="number"
                    name="unitPrice"
                    value={formData.unitPrice}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price Type
                  </label>
                  <select
                    name="priceType"
                    value={formData.priceType}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value="fixed">Fixed</option>
                    <option value="per_sqft">Per Sq Ft</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Stock Count *
                  </label>
                  <input
                    type="number"
                    name="stockCount"
                    value={formData.stockCount}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    AI Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    name="aiTags"
                    value={formData.aiTags}
                    onChange={handleInputChange}
                    placeholder="wedding, outdoor, elegant"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Image URL
                  </label>
                  <input
                    type="text"
                    name="imageUrl"
                    value={formData.imageUrl}
                    onChange={handleInputChange}
                    placeholder="/items/CHR-001.jpg"
                    className="input-field"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Format: /items/SKU-ID.jpg (e.g., /items/CHR-001.jpg)
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="input-field"
                    rows="3"
                  />
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button type="submit" className="flex-1 btn-primary">
                  Add Item
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Item Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="text-xl font-bold">Edit Item</h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleEditItem} className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    SKU ID *
                  </label>
                  <input
                    type="text"
                    name="skuId"
                    value={formData.skuId}
                    onChange={handleInputChange}
                    className="input-field bg-gray-100"
                    disabled
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    name="itemName"
                    value={formData.itemName}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    name="mainCategory"
                    value={formData.mainCategory}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Service Tier *
                  </label>
                  <select
                    name="serviceTier"
                    value={formData.serviceTier}
                    onChange={handleInputChange}
                    className="input-field"
                    required
                  >
                    <option value="Normal">Normal</option>
                    <option value="Luxury">Luxury</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Unit Price *
                  </label>
                  <input
                    type="number"
                    name="unitPrice"
                    value={formData.unitPrice}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price Type
                  </label>
                  <select
                    name="priceType"
                    value={formData.priceType}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value="fixed">Fixed</option>
                    <option value="per_sqft">Per Sq Ft</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Stock Count *
                  </label>
                  <input
                    type="number"
                    name="stockCount"
                    value={formData.stockCount}
                    onChange={handleInputChange}
                    className="input-field"
                    min="0"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    AI Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    name="aiTags"
                    value={formData.aiTags}
                    onChange={handleInputChange}
                    placeholder="wedding, outdoor, elegant"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Image URL
                  </label>
                  <input
                    type="text"
                    name="imageUrl"
                    value={formData.imageUrl}
                    onChange={handleInputChange}
                    placeholder="/items/CHR-001.jpg"
                    className="input-field"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Format: /items/SKU-ID.jpg (e.g., /items/CHR-001.jpg)
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="input-field"
                    rows="3"
                  />
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button type="submit" className="flex-1 btn-primary">
                  Update Item
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Damage Report Modal */}
      {showDamageModal && selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b flex items-center justify-between">
              <h3 className="text-xl font-bold">Report Damaged Items</h3>
              <button
                onClick={() => setShowDamageModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleDamageReport} className="p-6">
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Item:</p>
                <p className="font-semibold">{selectedItem.itemName}</p>
                <p className="text-sm text-gray-600 mt-2">Current Stock:</p>
                <p className="font-semibold text-lg">{selectedItem.stockCount}</p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Damaged Items *
                </label>
                <input
                  type="number"
                  value={damageData.damageCount}
                  onChange={(e) => setDamageData({ ...damageData, damageCount: e.target.value })}
                  className="input-field"
                  min="1"
                  max={selectedItem.stockCount}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Damage Reason
                </label>
                <textarea
                  value={damageData.reason}
                  onChange={(e) => setDamageData({ ...damageData, reason: e.target.value })}
                  className="input-field"
                  rows="3"
                  placeholder="Describe the damage..."
                />
              </div>

              <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <p className="text-sm text-orange-800">
                  <strong>Warning:</strong> This will reduce the stock count from{' '}
                  {selectedItem.stockCount} to{' '}
                  {selectedItem.stockCount - (parseInt(damageData.damageCount) || 0)}
                </p>
              </div>

              <div className="flex gap-3">
                <button type="submit" className="flex-1 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700">
                  Confirm Damage
                </button>
                <button
                  type="button"
                  onClick={() => setShowDamageModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInventory;
