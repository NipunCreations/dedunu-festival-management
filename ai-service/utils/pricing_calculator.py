"""
Pricing calculator with seasonal adjustments and logistics costs
"""

import logging
from datetime import datetime

logger = logging.getLogger(__name__)


class PricingCalculator:
    """Calculates final pricing with adjustments for seasonality, location, and logistics"""
    
    def __init__(self, config, inventory_manager):
        self.config = config
        self.inventory = inventory_manager
        
        # Base logistics costs
        self.base_transport_cost = 5000  # Base transport cost
        self.base_setup_cost = 3000      # Base setup cost
        
        # Distance-based transport multipliers (can be enhanced with actual distance calculation)
        self.location_multipliers = {
            'Indoor': 1.0,
            'Outdoor': 1.3  # Outdoor requires more logistics
        }
    
    def calculate_pricing(self, items, event_date, location, guest_count):
        """
        Calculate total pricing with all adjustments
        
        Args:
            items: List of selected items with quantities
            event_date: Event date string
            location: Indoor/Outdoor
            guest_count: Number of guests
        
        Returns:
            Dictionary with pricing breakdown
        """
        # Calculate subtotal from items
        subtotal = sum(item['itemTotal'] for item in items)
        
        # Apply seasonal adjustment
        seasonal_factor = self._get_seasonal_factor(event_date)
        seasonal_adjustment = subtotal * (seasonal_factor - 1.0)
        
        # Calculate transport cost
        transport_cost = self._calculate_transport(guest_count, location)
        
        # Calculate setup cost
        setup_cost = self._calculate_setup(guest_count, location, items)
        
        # Calculate total
        total = subtotal + seasonal_adjustment + transport_cost + setup_cost
        
        return {
            'subtotal': round(subtotal, 2),
            'seasonalAdjustment': round(seasonal_adjustment, 2),
            'transportCost': round(transport_cost, 2),
            'setupCost': round(setup_cost, 2),
            'total': round(total, 2),
            'breakdown': {
                'itemsTotal': round(subtotal, 2),
                'seasonalFactor': seasonal_factor,
                'isPeakSeason': seasonal_factor > 1.0
            }
        }
    
    def _get_seasonal_factor(self, event_date):
        """Calculate seasonal pricing factor"""
        try:
            event_datetime = datetime.strptime(event_date, '%Y-%m-%d')
            month = event_datetime.month
            
            if month in self.config.PEAK_SEASON_MONTHS:
                return self.config.PEAK_SEASON_MULTIPLIER
            else:
                return 1.0  # Normal season, no adjustment
                
        except Exception as e:
            logger.warning(f"Error parsing date for seasonal factor: {e}")
            return 1.0
    
    def _calculate_transport(self, guest_count, location):
        """Calculate transport cost based on guest count and location"""
        # Base cost
        transport = self.base_transport_cost
        
        # Guest count adjustment (more guests = more items = more trips)
        if guest_count > 200:
            transport += 3000  # Large event surcharge
        elif guest_count > 100:
            transport += 1500  # Medium event surcharge
        
        # Location adjustment
        location_multiplier = self.location_multipliers.get(location, 1.0)
        transport *= location_multiplier
        
        return transport
    
    def _calculate_setup(self, guest_count, location, items):
        """Calculate setup cost based on complexity"""
        # Base cost
        setup = self.base_setup_cost
        
        # Guest count adjustment
        if guest_count > 200:
            setup += 4000
        elif guest_count > 100:
            setup += 2000
        
        # Item complexity adjustment
        has_stage = any('Stage' in item.get('category', '') for item in items)
        has_marquee = any('Marquee' in item.get('category', '') for item in items)
        
        if has_stage:
            setup += 2500  # Stage setup is complex
        
        if has_marquee:
            setup += 5000  # Marquee setup is very complex
        
        # Location adjustment
        if location == 'Outdoor':
            setup *= 1.2  # Outdoor setup is more challenging
        
        return setup
    
    def calculate_discount(self, total, discount_percentage):
        """Calculate discount amount"""
        if 0 <= discount_percentage <= 100:
            discount_amount = total * (discount_percentage / 100)
            return {
                'discountPercentage': discount_percentage,
                'discountAmount': round(discount_amount, 2),
                'finalTotal': round(total - discount_amount, 2)
            }
        return None
    
    def calculate_advance_payment(self, total, advance_percentage=30):
        """Calculate advance payment (default 30%)"""
        advance = total * (advance_percentage / 100)
        balance = total - advance
        
        return {
            'advancePercentage': advance_percentage,
            'advanceAmount': round(advance, 2),
            'balanceDue': round(balance, 2)
        }
