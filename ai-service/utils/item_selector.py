"""
Intelligent item selection based on event details
"""

import logging

logger = logging.getLogger(__name__)


class ItemSelector:
    """Selects appropriate rental items based on event requirements"""
    
    def __init__(self, config, inventory_manager):
        self.config = config
        self.inventory = inventory_manager
        
        # Base multipliers for different item categories
        self.base_multipliers = {
            'chairs': 1.0,  # 1 chair per guest
            'tables': 0.1,  # 1 table per 10 guests
            'plates': 1.2,  # Extra for backup
            'glasses': 1.5,  # Multiple glass types
            'cutlery': 3.0,  # Spoon, fork, knife per guest
            'linen': 0.1,   # Table cloths
            'serving': 0.05  # Serving dishes
        }
    
    def select_items(self, event_type, tier, guest_count, location, additional_requirements=''):
        """
        Select appropriate items based on event details
        
        Returns list of selected items with quantities
        """
        selected_items = []
        
        # 1. Select furniture (chairs and tables)
        selected_items.extend(self._select_furniture(guest_count, tier))
        
        # 2. Select tableware (plates, glasses, cutlery)
        selected_items.extend(self._select_tableware(guest_count, tier, event_type))
        
        # 3. Select linen (tablecloths, chair covers)
        if tier == 'Luxury' or 'linen' in additional_requirements.lower():
            selected_items.extend(self._select_linen(guest_count, tier))
        
        # 4. Select marquee for outdoor events
        if location == 'Outdoor':
            selected_items.extend(self._select_marquee(guest_count, tier))
        
        # 5. Select stage items for weddings and corporate events
        if event_type in ['Wedding', 'Corporate Event', 'Product Launch', 'Conference']:
            selected_items.extend(self._select_stage_items(tier, event_type))
        
        # 6. Add decorative items for luxury tier
        if tier == 'Luxury':
            selected_items.extend(self._select_decorative_items(event_type))
        
        return selected_items
    
    def _select_furniture(self, guest_count, tier):
        """Select chairs and tables"""
        items = []
        
        # Chairs
        chair_category = 'Furniture'
        chairs = self.inventory.get_items_by_category(chair_category)
        
        # Filter by tier
        suitable_chairs = [c for c in chairs if 'Chair' in c.get('Item_Name', c.get('itemName', ''))
                          and c.get('Service_Tier', c.get('serviceTier')) == tier]
        
        if suitable_chairs:
            chair = suitable_chairs[0]
            items.append(self._format_item(chair, int(guest_count * 1.0)))
        
        # Tables (1 table per 10 guests, rounded up)
        tables = [t for t in chairs if 'Table' in t.get('Item_Name', t.get('itemName', ''))
                 and t.get('Service_Tier', t.get('serviceTier')) == tier]
        
        if tables:
            table = tables[0]
            table_count = max(1, int(guest_count / 10))
            items.append(self._format_item(table, table_count))
        
        return items
    
    def _select_tableware(self, guest_count, tier, event_type):
        """Select plates, glasses, and cutlery"""
        items = []
        
        # Plates
        plates = self.inventory.get_items_by_category('Crockery')
        dinner_plates = [p for p in plates if 'Plate' in p.get('Item_Name', p.get('itemName', ''))]
        if dinner_plates:
            items.append(self._format_item(dinner_plates[0], int(guest_count * 1.2)))
        
        # Bowls for certain events
        if event_type in ['Wedding', 'Corporate Event']:
            bowls = [p for p in plates if 'Bowl' in p.get('Item_Name', p.get('itemName', ''))]
            if bowls:
                items.append(self._format_item(bowls[0], int(guest_count * 1.0)))
        
        # Glasses
        glasses = self.inventory.get_items_by_category('Glassware')
        water_glasses = [g for g in glasses if 'Water' in g.get('Item_Name', g.get('itemName', ''))]
        if water_glasses:
            items.append(self._format_item(water_glasses[0], int(guest_count * 1.5)))
        
        # Wine glasses for luxury tier
        if tier == 'Luxury':
            wine_glasses = [g for g in glasses if 'Wine' in g.get('Item_Name', g.get('itemName', ''))]
            if wine_glasses:
                items.append(self._format_item(wine_glasses[0], int(guest_count * 1.0)))
        
        # Cutlery (spoon, fork, knife)
        cutlery = self.inventory.get_items_by_category('Cutlery')
        for cutlery_item in cutlery[:3]:  # First 3 items (typically spoon, fork, knife)
            items.append(self._format_item(cutlery_item, int(guest_count * 1.0)))
        
        return items
    
    def _select_linen(self, guest_count, tier):
        """Select tablecloths and chair covers"""
        items = []
        
        linen = self.inventory.get_items_by_category('Linen')
        
        # Table cloths (1 per table)
        table_count = max(1, int(guest_count / 10))
        tablecloths = [l for l in linen if 'Table' in l.get('Item_Name', l.get('itemName', ''))]
        if tablecloths:
            items.append(self._format_item(tablecloths[0], table_count))
        
        # Chair covers for luxury tier
        if tier == 'Luxury':
            chair_covers = [l for l in linen if 'Chair' in l.get('Item_Name', l.get('itemName', ''))]
            if chair_covers:
                items.append(self._format_item(chair_covers[0], int(guest_count * 1.0)))
        
        return items
    
    def _select_marquee(self, guest_count, tier):
        """Select marquee for outdoor events"""
        items = []
        
        marquees = self.inventory.get_items_by_category('Marquee')
        
        if marquees:
            # Calculate required square footage (5 sqft per guest + 20% buffer)
            required_sqft = int(guest_count * 5 * 1.2)
            
            # Select German Marquee
            german_marquee = [m for m in marquees if 'German' in m.get('Item_Name', m.get('itemName', ''))]
            if german_marquee:
                items.append(self._format_item(german_marquee[0], required_sqft))
        
        return items
    
    def _select_stage_items(self, tier, event_type):
        """Select stage and backdrop items"""
        items = []
        
        stages = self.inventory.get_items_by_category('Stage')
        
        if stages:
            # Stage platform
            platform = [s for s in stages if 'Platform' in s.get('Item_Name', s.get('itemName', ''))]
            if platform:
                items.append(self._format_item(platform[0], 1))
            
            # Backdrop for luxury tier or weddings
            if tier == 'Luxury' or event_type == 'Wedding':
                backdrop = [s for s in stages if 'Backdrop' in s.get('Item_Name', s.get('itemName', ''))]
                if backdrop:
                    items.append(self._format_item(backdrop[0], 1))
        
        return items
    
    def _select_decorative_items(self, event_type):
        """Select decorative items for luxury events"""
        items = []
        
        # Search for decorative items in inventory
        decorative_keywords = ['Decoration', 'Centerpiece', 'Lighting', 'Candle']
        
        for keyword in decorative_keywords:
            decorative = self.inventory.search_items(keyword)
            if decorative:
                items.append(self._format_item(decorative[0], 1))
                break  # Add one decorative item
        
        return items
    
    def _format_item(self, item, quantity):
        """Format item for response"""
        sku_id = item.get('SKU_ID', item.get('skuId'))
        item_name = item.get('Item_Name', item.get('itemName'))
        category = item.get('Main_Category', item.get('mainCategory'))
        unit_price = item.get('Unit_Price', item.get('unitPrice', 0))
        price_type = item.get('Price_Type', item.get('priceType', 'fixed'))
        
        # Calculate item total
        item_total = unit_price * quantity
        
        return {
            'skuId': sku_id,
            'name': item_name,
            'category': category,
            'quantity': quantity,
            'unitPrice': unit_price,
            'priceType': price_type,
            'itemTotal': item_total
        }
