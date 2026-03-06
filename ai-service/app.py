"""
Dedunu Festival Goods - AI Quotation Prediction Service
Flask microservice for intelligent rental item prediction based on event details
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv
import logging

# Import prediction modules
from utils.predictor import QuotationPredictor
from utils.config import Config

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize predictor
config = Config()
predictor = QuotationPredictor(config)

# Health check endpoint
@app.route('/health', methods=['GET'])
def health_check():
    """Check if the service is running"""
    return jsonify({
        'status': 'healthy',
        'service': 'AI Quotation Prediction Service',
        'version': '1.0.0'
    }), 200


# Predict quotation endpoint
@app.route('/predict', methods=['POST'])
def predict_quotation():
    """
    Predict rental items and pricing based on event details
    
    Expected JSON payload:
    {
        "eventType": "Wedding",
        "tier": "Luxury",
        "guestCount": 150,
        "location": "Indoor",
        "date": "2026-05-15",
        "venue": "Hotel Grand",
        "additionalRequirements": "Stage setup needed"
    }
    
    Returns:
    {
        "success": true,
        "items": [...],
        "pricing": {...},
        "confidence": 85,
        "recommendations": [...]
    }
    """
    try:
        # Validate request
        if not request.json:
            return jsonify({
                'success': False,
                'error': 'Request body must be JSON'
            }), 400
        
        data = request.json
        
        # Validate required fields
        required_fields = ['eventType', 'tier', 'guestCount', 'location', 'date']
        missing_fields = [field for field in required_fields if field not in data]
        
        if missing_fields:
            return jsonify({
                'success': False,
                'error': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400
        
        # Validate data types and ranges
        try:
            guest_count = int(data['guestCount'])
            if guest_count < 1:
                raise ValueError('Guest count must be positive')
        except (ValueError, TypeError) as e:
            return jsonify({
                'success': False,
                'error': f'Invalid guest count: {str(e)}'
            }), 400
        
        # Make prediction
        logger.info(f"Predicting quotation for {data['eventType']} - {guest_count} guests")
        
        prediction = predictor.predict(
            event_type=data['eventType'],
            tier=data['tier'],
            guest_count=guest_count,
            location=data['location'],
            event_date=data['date'],
            venue=data.get('venue', ''),
            additional_requirements=data.get('additionalRequirements', '')
        )
        
        logger.info(f"Prediction successful - Confidence: {prediction['confidence']}%")
        
        return jsonify({
            'success': True,
            'data': prediction
        }), 200
        
    except Exception as e:
        logger.error(f"Prediction error: {str(e)}", exc_info=True)
        return jsonify({
            'success': False,
            'error': 'Failed to generate prediction',
            'details': str(e)
        }), 500


# Get model info endpoint
@app.route('/model/info', methods=['GET'])
def get_model_info():
    """Get information about the current prediction model"""
    try:
        info = predictor.get_model_info()
        return jsonify({
            'success': True,
            'data': info
        }), 200
    except Exception as e:
        logger.error(f"Model info error: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


# Retrain model endpoint (for future use)
@app.route('/model/retrain', methods=['POST'])
def retrain_model():
    """Retrain the prediction model with new data"""
    try:
        logger.info("Starting model retraining...")
        result = predictor.retrain_model()
        return jsonify({
            'success': True,
            'message': 'Model retrained successfully',
            'data': result
        }), 200
    except Exception as e:
        logger.error(f"Retraining error: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'success': False,
        'error': 'Endpoint not found'
    }), 404


@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'success': False,
        'error': 'Internal server error'
    }), 500


if __name__ == '__main__':
    port = int(os.getenv('PORT', 5001))
    host = os.getenv('HOST', '0.0.0.0')
    debug = os.getenv('FLASK_DEBUG', 'False').lower() == 'true'
    
    logger.info(f"Starting AI Quotation Service on {host}:{port}")
    logger.info(f"Debug mode: {debug}")
    
    app.run(host=host, port=port, debug=debug)
