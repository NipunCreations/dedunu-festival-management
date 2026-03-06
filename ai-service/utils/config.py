"""
Configuration management for AI service
"""

import os
from pathlib import Path


class Config:
    """Configuration class for AI prediction service"""
    
    def __init__(self):
        # Base paths
        self.BASE_DIR = Path(__file__).parent.parent
        self.MODEL_DIR = self.BASE_DIR / 'models'
        self.DATA_DIR = self.BASE_DIR / 'data'
        
        # Create directories if they don't exist
        self.MODEL_DIR.mkdir(exist_ok=True)
        self.DATA_DIR.mkdir(exist_ok=True)
        
        # Model configuration
        self.MODEL_PATH = os.getenv('MODEL_PATH', str(self.MODEL_DIR / 'quotation_predictor.pkl'))
        self.TRAINING_DATA_PATH = os.getenv('TRAINING_DATA_PATH', str(self.DATA_DIR / 'training_data.json'))
        self.INVENTORY_DATA_PATH = os.getenv('INVENTORY_DATA_PATH', str(self.DATA_DIR / 'inventory.json'))
        
        # Prediction thresholds
        self.MIN_CONFIDENCE_SCORE = int(os.getenv('MIN_CONFIDENCE_SCORE', 60))
        self.DEFAULT_CONFIDENCE_SCORE = int(os.getenv('DEFAULT_CONFIDENCE_SCORE', 75))
        
        # Seasonal pricing multipliers
        self.PEAK_SEASON_MULTIPLIER = float(os.getenv('PEAK_SEASON_MULTIPLIER', 1.2))
        self.OFF_SEASON_MULTIPLIER = float(os.getenv('OFF_SEASON_MULTIPLIER', 0.9))
        
        # Peak season months (December-January, April-May for weddings in Sri Lanka)
        self.PEAK_SEASON_MONTHS = [12, 1, 4, 5]
        
        # Service configuration
        self.ENABLE_MODEL_TRAINING = os.getenv('ENABLE_MODEL_TRAINING', 'True').lower() == 'true'
        self.AUTO_RETRAIN_THRESHOLD = int(os.getenv('AUTO_RETRAIN_THRESHOLD', 100))
        
        # Event type categories
        self.EVENT_TYPES = [
            'Wedding',
            'Birthday',
            'Corporate Event',
            'Anniversary',
            'House Warming',
            'Religious Ceremony',
            'Product Launch',
            'Conference',
            'Exhibition',
            'Festival'
        ]
        
        # Service tiers
        self.SERVICE_TIERS = ['Normal', 'Luxury']
        
        # Location types
        self.LOCATION_TYPES = ['Indoor', 'Outdoor']
        
        # Guest count ranges for categorization
        self.GUEST_COUNT_RANGES = {
            'small': (1, 50),
            'medium': (51, 150),
            'large': (151, 300),
            'xlarge': (301, 1000)
        }
