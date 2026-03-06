const Inventory = require('../models/Inventory');

// @desc    Get all inventory items
// @route   GET /api/inventory/items
// @access  Public
exports.getAllItems = async (req, res) => {
  try {
    const { category, tier, search, available } = req.query;
    
    // Build query
    let query = {};
    
    if (category) {
      query.mainCategory = category;
    }
    
    if (tier) {
      query.serviceTier = tier;
    }
    
    if (search) {
      query.$or = [
        { itemName: { $regex: search, $options: 'i' } },
        { skuId: { $regex: search, $options: 'i' } },
        { aiTags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    if (available !== undefined) {
      query.isAvailable = available === 'true';
    }

    const items = await Inventory.find(query).sort({ mainCategory: 1, itemName: 1 });

    res.json({
      success: true,
      count: items.length,
      items
    });
  } catch (error) {
    console.error('Get items error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching inventory items',
      error: error.message
    });
  }
};

// @desc    Get single inventory item
// @route   GET /api/inventory/items/:id
// @access  Public
exports.getItemById = async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    res.json({
      success: true,
      item
    });
  } catch (error) {
    console.error('Get item error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching item',
      error: error.message
    });
  }
};

// @desc    Create inventory item
// @route   POST /api/inventory/items
// @access  Private/Admin
exports.createItem = async (req, res) => {
  try {
    const item = await Inventory.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Item created successfully',
      item
    });
  } catch (error) {
    console.error('Create item error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating item',
      error: error.message
    });
  }
};

// @desc    Update inventory item
// @route   PUT /api/inventory/items/:id
// @access  Private/Admin
exports.updateItem = async (req, res) => {
  try {
    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    res.json({
      success: true,
      message: 'Item updated successfully',
      item
    });
  } catch (error) {
    console.error('Update item error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating item',
      error: error.message
    });
  }
};

// @desc    Delete inventory item
// @route   DELETE /api/inventory/items/:id
// @access  Private/Admin
exports.deleteItem = async (req, res) => {
  try {
    const item = await Inventory.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    res.json({
      success: true,
      message: 'Item deleted successfully'
    });
  } catch (error) {
    console.error('Delete item error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting item',
      error: error.message
    });
  }
};

// @desc    Get all categories
// @route   GET /api/inventory/categories
// @access  Public
exports.getCategories = async (req, res) => {
  try {
    const categories = await Inventory.distinct('mainCategory');

    res.json({
      success: true,
      categories
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching categories',
      error: error.message
    });
  }
};

// @desc    Get service tiers
// @route   GET /api/inventory/tiers
// @access  Public
exports.getTiers = async (req, res) => {
  try {
    const tiers = await Inventory.distinct('serviceTier');

    res.json({
      success: true,
      tiers
    });
  } catch (error) {
    console.error('Get tiers error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching tiers',
      error: error.message
    });
  }
};

// @desc    Check stock availability
// @route   POST /api/inventory/check-availability
// @access  Public
exports.checkAvailability = async (req, res) => {
  try {
    const { items } = req.body; // Array of {skuId, quantity}

    const availability = [];

    for (const item of items) {
      const inventoryItem = await Inventory.findOne({ skuId: item.skuId });
      
      if (!inventoryItem) {
        availability.push({
          skuId: item.skuId,
          available: false,
          message: 'Item not found'
        });
        continue;
      }

      const isAvailable = inventoryItem.stockCount >= item.quantity;
      
      availability.push({
        skuId: item.skuId,
        itemName: inventoryItem.itemName,
        requested: item.quantity,
        inStock: inventoryItem.stockCount,
        available: isAvailable,
        message: isAvailable ? 'Available' : `Only ${inventoryItem.stockCount} available`
      });
    }

    res.json({
      success: true,
      availability
    });
  } catch (error) {
    console.error('Check availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking availability',
      error: error.message
    });
  }
};
