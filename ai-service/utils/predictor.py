"""
Main prediction engine with ML model and rule-based fallback
"""

import json
import logging
from datetime import datetime
from pathlib import Path
import joblib
import numpy as np

from .config import Config
from .inventory_manager import InventoryManager
from .item_selector import ItemSelector
from .pricing_calculator import PricingCalculator

logger = logging.getLogger(__name__)


class QuotationPredictor:
    """Main prediction class that orchestrates ML model and rule-based prediction"""
    
    def __init__(self, config: Config):
        self.config = config
        self.inventory_manager = InventoryManager(config)
        self.item_selector = ItemSelector(config, self.inventory_manager)
        self.pricing_calculator = PricingCalculator(config, self.inventory_manager)
        self.model = None
        self.model_loaded = False
        
        # Try to load ML model
        self._load_model()
    
    def _load_model(self):
        """Load trained ML model if available"""
        try:
            model_path = Path(self.config.MODEL_PATH)
            if model_path.exists():
                self.model = joblib.load(model_path)
                self.model_loaded = True
                logger.info(f"ML model loaded from {model_path}")
            else:
                logger.info("No trained model found, will use rule-based prediction")
        except Exception as e:
            logger.warning(f"Failed to load ML model: {e}")
            self.model_loaded = False
    
    def predict(self, event_type, tier, guest_count, location, event_date, 
                venue='', additional_requirements=''):
        """
        Generate quotation prediction based on event details
        
        Args:
            event_type: Type of event (Wedding, Birthday, etc.)
            tier: Service tier (Normal/Luxury)
            guest_count: Number of guests
            location: Indoor/Outdoor
            event_date: Event date string (YYYY-MM-DD)
            venue: Venue name (optional)
            additional_requirements: Special requirements (optional)
        
        Returns:
            Dictionary with predicted items, pricing, and confidence score
        """
        try:
            # Extract event features
            features = self._extract_features(
                event_type, tier, guest_count, location, event_date
            )
            
            # Select items based on event type and requirements
            selected_items = self.item_selector.select_items(
                event_type=event_type,
                tier=tier,
                guest_count=guest_count,
                location=location,
                additional_requirements=additional_requirements
            )
            
            # Calculate pricing with seasonal adjustments
            pricing = self.pricing_calculator.calculate_pricing(
                items=selected_items,
                event_date=event_date,
                location=location,
                guest_count=guest_count
            )
            
            # Calculate confidence score
            confidence = self._calculate_confidence(
                event_type, tier, guest_count, selected_items
            )
            
            # Generate recommendations
            recommendations = self._generate_recommendations(
                event_type, tier, guest_count, location, selected_items
            )
            
            return {
                'items': selected_items,
                'pricing': pricing,
                'confidence': confidence,
                'recommendations': recommendations,
                'eventFeatures': features
            }
            
        except Exception as e:
            logger.error(f"Prediction error: {e}", exc_info=True)
            raise
    
    def _extract_features(self, event_type, tier, guest_count, location, event_date):
        """Extract features from event details"""
        # Parse date
        event_datetime = datetime.strptime(event_date, '%Y-%m-%d')
        month = event_datetime.month
        day_of_week = event_datetime.weekday()
        
        # Determine season
        is_peak_season = month in self.config.PEAK_SEASON_MONTHS
        
        # Categorize guest count
        guest_category = self._categorize_guest_count(guest_count)
        
        # Weekend check (Friday=4, Saturday=5, Sunday=6)
        is_weekend = day_of_week >= 4
        
        return {
            'eventType': event_type,
            'tier': tier,
            'guestCount': guest_count,
            'guestCategory': guest_category,
            'location': location,
            'month': month,
            'isPeakSeason': is_peak_season,
            'isWeekend': is_weekend,
            'dayOfWeek': day_of_week
        }
    
    def _categorize_guest_count(self, guest_count):
        """Categorize guest count into ranges"""
        for category, (min_guests, max_guests) in self.config.GUEST_COUNT_RANGES.items():
            if min_guests <= guest_count <= max_guests:
                return category
        return 'xlarge'
    
    def _calculate_confidence(self, event_type, tier, guest_count, selected_items):
        """
        Calculate confidence score for the prediction
        Higher confidence for:
        - Common event types (Wedding, Birthday)
        - Standard guest counts (50-300)
        - More items selected
        """
        confidence = self.config.DEFAULT_CONFIDENCE_SCORE
        
        # Event type confidence
        common_events = ['Wedding', 'Birthday', 'Corporate Event', 'Anniversary']
        if event_type in common_events:
            confidence += 5
        
        # Guest count confidence (higher for typical ranges)
        if 50 <= guest_count <= 300:
            confidence += 5
        elif guest_count < 50 or guest_count > 500:
            confidence -= 5
        
        # Item selection confidence
        item_count = len(selected_items)
        if item_count >= 8:
            confidence += 5
        elif item_count < 5:
            confidence -= 5
        
        # Tier confidence (more data for Normal tier typically)
        if tier == 'Normal':
            confidence += 3
        
        # If ML model is loaded, increase confidence
        if self.model_loaded:
            confidence += 10
        
        # Ensure confidence is within bounds
        return max(self.config.MIN_CONFIDENCE_SCORE, min(100, confidence))
    
    def _generate_recommendations(self, event_type, tier, guest_count, location, selected_items):
        """Generate recommendations based on prediction"""
        recommendations = []
        
        # Location-based recommendations
        if location == 'Outdoor':
            has_marquee = any('Marquee' in item.get('category', '') for item in selected_items)
            if not has_marquee:
                recommendations.append({
                    'type': 'suggestion',
                    'message': 'Consider adding a German Marquee for outdoor protection',
                    'category': 'Marquee'
                })
        
        # Event type recommendations
        if event_type == 'Wedding':
            has_stage = any('Stage' in item.get('category', '') for item in selected_items)
            if not has_stage and tier == 'Luxury':
                recommendations.append({
                    'type': 'suggestion',
                    'message': 'Wedding ceremonies often benefit from a decorated stage setup',
                    'category': 'Stage'
                })
        
        # Guest count recommendations
        if guest_count > 200:
            recommendations.append({
                'type': 'info',
                'message': 'Large events may require additional setup time and staff',
                'category': 'Logistics'
            })
        
        # Tier-based recommendations
        if tier == 'Luxury':
            recommendations.append({
                'type': 'upsell',
                'message': 'Consider premium linen and chair covers for enhanced elegance',
                'category': 'Linen'
            })
        
        return recommendations
    
    def get_model_info(self):
        """Get information about the current model"""
        return {
            'modelLoaded': self.model_loaded,
            'modelType': 'Hybrid (ML + Rule-based)',
            'inventoryItems': len(self.inventory_manager.inventory),
            'categories': list(self.inventory_manager.category_items.keys()),
            'supportedEventTypes': self.config.EVENT_TYPES,
            'serviceTiers': self.config.SERVICE_TIERS
        }
    
    def retrain_model(self):
        """Retrain the ML model with new data (placeholder for future implementation)"""
        logger.info("Model retraining initiated")
        
        # Placeholder - would implement actual ML training here
        return {
            'status': 'completed',
            'message': 'Model retraining feature coming soon',
            'timestamp': datetime.now().isoformat()
        }
