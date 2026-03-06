"""
Inventory data loader and manager
"""

import json
import logging
from pathlib import Path

logger = logging.getLogger(__name__)


class InventoryManager:
    """Manages inventory data for prediction service"""
    
    def __init__(self, config):
        self.config = config
        self.inventory = {}
        self.category_items = {}
        self.load_inventory()
    
    def load_inventory(self):
        """Load inventory data from JSON file"""
        try:
            inventory_path = Path(self.config.INVENTORY_DATA_PATH)
            
            if inventory_path.exists():
                with open(inventory_path, 'r') as f:
                    data = json.load(f)
                    self._process_inventory(data)
                logger.info(f"Loaded {len(self.inventory)} items from inventory")
            else:
                logger.warning(f"Inventory file not found: {inventory_path}")
                self._create_default_inventory()
        except Exception as e:
            logger.error(f"Error loading inventory: {e}")
            self._create_default_inventory()
    
    def _process_inventory(self, data):
        """Process and categorize inventory items"""
        self.inventory = {}
        self.category_items = {}
        
        # Handle both list and dict with 'inventory' key
        items = data if isinstance(data, list) else data.get('inventory', [])
        
        for item in items:
            sku_id = item.get('SKU_ID', item.get('skuId'))
            if sku_id:
                self.inventory[sku_id] = item
                
                # Categorize by main category
                category = item.get('Main_Category', item.get('mainCategory', 'Other'))
                if category not in self.category_items:
                    self.category_items[category] = []
                self.category_items[category].append(item)
    
    def _create_default_inventory(self):
        """Create default inventory structure based on common rental items"""
        logger.info("Creating default inventory structure")
        
        default_items = [
            # Furniture
            {'SKU_ID': 'F001', 'Item_Name': 'Plastic Chair', 'Main_Category': 'Furniture', 
             'Service_Tier': 'Normal', 'Unit_Price': 50, 'Stock_Count': 500},
            {'SKU_ID': 'F002', 'Item_Name': 'Cushion Chair', 'Main_Category': 'Furniture',
             'Service_Tier': 'Luxury', 'Unit_Price': 75, 'Stock_Count': 300},
            {'SKU_ID': 'F010', 'Item_Name': 'Round Table (6ft)', 'Main_Category': 'Furniture',
             'Service_Tier': 'Normal', 'Unit_Price': 500, 'Stock_Count': 100},
            
            # Glassware
            {'SKU_ID': 'G001', 'Item_Name': 'Water Glass', 'Main_Category': 'Glassware',
             'Service_Tier': 'Normal', 'Unit_Price': 15, 'Stock_Count': 1000},
            {'SKU_ID': 'G010', 'Item_Name': 'Wine Glass', 'Main_Category': 'Glassware',
             'Service_Tier': 'Luxury', 'Unit_Price': 25, 'Stock_Count': 500},
            
            # Cutlery
            {'SKU_ID': 'C001', 'Item_Name': 'Spoon', 'Main_Category': 'Cutlery',
             'Service_Tier': 'Normal', 'Unit_Price': 10, 'Stock_Count': 1000},
            {'SKU_ID': 'C005', 'Item_Name': 'Fork', 'Main_Category': 'Cutlery',
             'Service_Tier': 'Normal', 'Unit_Price': 10, 'Stock_Count': 1000},
            
            # Crockery
            {'SKU_ID': 'CR001', 'Item_Name': 'Dinner Plate', 'Main_Category': 'Crockery',
             'Service_Tier': 'Normal', 'Unit_Price': 25, 'Stock_Count': 800},
            {'SKU_ID': 'CR010', 'Item_Name': 'Bowl', 'Main_Category': 'Crockery',
             'Service_Tier': 'Normal', 'Unit_Price': 20, 'Stock_Count': 600},
            
            # Marquee
            {'SKU_ID': 'M001', 'Item_Name': 'German Marquee', 'Main_Category': 'Marquee',
             'Service_Tier': 'Luxury', 'Unit_Price': 50, 'Stock_Count': 5000,
             'Price_Type': 'per_sqft'},
            
            # Linen
            {'SKU_ID': 'L001', 'Item_Name': 'Table Cloth (6ft)', 'Main_Category': 'Linen',
             'Service_Tier': 'Normal', 'Unit_Price': 100, 'Stock_Count': 200},
            {'SKU_ID': 'L010', 'Item_Name': 'Chair Cover', 'Main_Category': 'Linen',
             'Service_Tier': 'Luxury', 'Unit_Price': 75, 'Stock_Count': 400},
            
            # Stage
            {'SKU_ID': 'S001', 'Item_Name': 'Stage Platform (4x8 ft)', 'Main_Category': 'Stage',
             'Service_Tier': 'Normal', 'Unit_Price': 1500, 'Stock_Count': 50},
            {'SKU_ID': 'S010', 'Item_Name': 'Stage Backdrop', 'Main_Category': 'Stage',
             'Service_Tier': 'Luxury', 'Unit_Price': 2500, 'Stock_Count': 20},
        ]
        
        self._process_inventory(default_items)
    
    def get_items_by_category(self, category):
        """Get all items in a specific category"""
        return self.category_items.get(category, [])
    
    def get_items_by_tier(self, tier):
        """Get all items matching service tier"""
        return [item for item in self.inventory.values() 
                if item.get('Service_Tier', item.get('serviceTier')) == tier]
    
    def get_item(self, sku_id):
        """Get specific item by SKU ID"""
        return self.inventory.get(sku_id)
    
    def search_items(self, query):
        """Search items by name or tags"""
        query_lower = query.lower()
        results = []
        
        for item in self.inventory.values():
            item_name = item.get('Item_Name', item.get('itemName', '')).lower()
            tags = item.get('AI_Tags', item.get('aiTags', []))
            
            if query_lower in item_name or any(query_lower in tag.lower() for tag in tags):
                results.append(item)
        
        return results
    
    def get_available_stock(self, sku_id):
        """Get available stock count for an item"""
        item = self.get_item(sku_id)
        if item:
            return item.get('Stock_Count', item.get('stockCount', 0))
        return 0
