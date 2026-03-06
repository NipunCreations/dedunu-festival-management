# AI Quotation Prediction Service

Python Flask microservice for intelligent rental item prediction and quotation generation for Dedunu Festival Goods Suppliers.

## 🎯 Features

- **Intelligent Item Selection**: AI-powered algorithm selects appropriate items based on event type, guest count, and preferences
- **Dynamic Pricing**: Calculates pricing with seasonal adjustments, logistics costs, and location-based multipliers
- **Hybrid Prediction**: Combines ML model (when available) with rule-based fallback for reliability
- **RESTful API**: Simple JSON API for integration with Node.js backend
- **Configurable**: Extensive configuration options for customizing prediction behavior

## 🏗️ Architecture

```
ai-service/
├── app.py                      # Main Flask application
├── requirements.txt            # Python dependencies
├── .env.example               # Environment variables template
├── start.sh                   # Startup script
├── utils/
│   ├── __init__.py
│   ├── config.py              # Configuration management
│   ├── predictor.py           # Main prediction orchestrator
│   ├── item_selector.py       # Item selection algorithm
│   ├── pricing_calculator.py  # Pricing calculation logic
│   └── inventory_manager.py   # Inventory data management
├── models/                    # ML models (generated)
├── data/
│   ├── inventory.json         # Inventory data
│   └── training_data.json     # Event training samples
└── logs/                      # Application logs
```

## 🚀 Quick Start

### Prerequisites

- Python 3.9 or higher
- pip (Python package manager)
- Virtual environment (recommended)

### Installation

1. **Navigate to AI service directory:**
   ```bash
   cd ai-service
   ```

2. **Create virtual environment:**
   ```bash
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env file with your settings
   ```

5. **Start the service:**
   ```bash
   # Using startup script (recommended)
   ./start.sh

   # Or manually
   python app.py
   ```

The service will start on `http://localhost:5001`

## 📡 API Endpoints

### Health Check
```http
GET /health
```

**Response:**
```json
{
  "status": "healthy",
  "service": "AI Quotation Prediction Service",
  "version": "1.0.0"
}
```

### Predict Quotation
```http
POST /predict
Content-Type: application/json
```

**Request Body:**
```json
{
  "eventType": "Wedding",
  "tier": "Luxury",
  "guestCount": 150,
  "location": "Outdoor",
  "date": "2026-05-15",
  "venue": "Hotel Grand Ballroom",
  "additionalRequirements": "Stage setup needed"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "skuId": "F002",
        "name": "Cushion Chair",
        "category": "Furniture",
        "quantity": 150,
        "unitPrice": 75,
        "priceType": "fixed",
        "itemTotal": 11250
      },
      // ... more items
    ],
    "pricing": {
      "subtotal": 85000,
      "seasonalAdjustment": 0,
      "transportCost": 6500,
      "setupCost": 9500,
      "total": 101000
    },
    "confidence": 85,
    "recommendations": [
      {
        "type": "suggestion",
        "message": "Consider premium linen and chair covers for enhanced elegance",
        "category": "Linen"
      }
    ]
  }
}
```

### Get Model Info
```http
GET /model/info
```

**Response:**
```json
{
  "success": true,
  "data": {
    "modelLoaded": false,
    "modelType": "Hybrid (ML + Rule-based)",
    "inventoryItems": 16,
    "categories": ["Furniture", "Glassware", "Cutlery", "Crockery", "Marquee", "Linen", "Stage"],
    "supportedEventTypes": ["Wedding", "Birthday", "Corporate Event", "Anniversary", "..."],
    "serviceTiers": ["Normal", "Luxury"]
  }
}
```

### Retrain Model (Future)
```http
POST /model/retrain
```

## 🧠 Prediction Logic

### Item Selection Algorithm

The AI service uses a sophisticated multi-factor algorithm:

1. **Base Requirements** (Guest Count Driven):
   - Chairs: 1.0 × guest count
   - Tables: 0.1 × guest count (1 table per 10 guests)
   - Plates: 1.2 × guest count (20% buffer)
   - Glasses: 1.5 × guest count (multiple types)
   - Cutlery: 3.0 × guest count (spoon, fork, knife)

2. **Event Type Rules**:
   - **Wedding**: Adds stage, luxury linen, chair covers, extra glassware
   - **Corporate Event**: Adds stage, presentation equipment
   - **Birthday**: Basic setup with optional decorations
   - **Conference**: Tables, chairs, minimal glassware

3. **Tier-Based Selection**:
   - **Normal**: Standard plastic chairs, basic glassware, minimal linen
   - **Luxury**: Cushion chairs, wine glasses, premium linen, chair covers, decorative items

4. **Location Adjustments**:
   - **Outdoor**: Adds German Marquee (5 sqft per guest + 20% buffer)
   - **Indoor**: Standard setup without marquee

### Pricing Calculation

**Formula:**
```
Total = Subtotal + Seasonal Adjustment + Transport + Setup
```

**Components:**

1. **Subtotal**: Sum of all item prices
2. **Seasonal Adjustment**:
   - Peak Season (Dec, Jan, Apr, May): +20%
   - Off Season: No adjustment
3. **Transport Cost**:
   - Base: Rs. 5,000
   - Medium events (100-200 guests): +Rs. 1,500
   - Large events (200+ guests): +Rs. 3,000
   - Outdoor multiplier: ×1.3
4. **Setup Cost**:
   - Base: Rs. 3,000
   - Medium events: +Rs. 2,000
   - Large events: +Rs. 4,000
   - With stage: +Rs. 2,500
   - With marquee: +Rs. 5,000
   - Outdoor multiplier: ×1.2

### Confidence Scoring

Confidence score (60-100) based on:
- Common event types: +5
- Standard guest count (50-300): +5
- Good item coverage (8+ items): +5
- Normal tier (more historical data): +3
- ML model loaded: +10

## 🔧 Configuration

Edit `.env` file to customize:

```bash
# Server
PORT=5001
HOST=0.0.0.0

# Prediction Thresholds
MIN_CONFIDENCE_SCORE=60
DEFAULT_CONFIDENCE_SCORE=75

# Seasonal Pricing (1.0 = no change)
PEAK_SEASON_MULTIPLIER=1.2
OFF_SEASON_MULTIPLIER=0.9

# Model Training
ENABLE_MODEL_TRAINING=True
AUTO_RETRAIN_THRESHOLD=100
```

## 📊 Inventory Data

The service loads inventory from `data/inventory.json`. Format:

```json
{
  "inventory": [
    {
      "SKU_ID": "F001",
      "Item_Name": "Plastic Chair",
      "Main_Category": "Furniture",
      "Service_Tier": "Normal",
      "Unit_Price": 50,
      "Stock_Count": 500,
      "AI_Tags": ["seating", "chair", "basic"]
    }
  ]
}
```

To update inventory, edit this file and restart the service.

## 🧪 Testing

### Test with curl:

```bash
# Health check
curl http://localhost:5001/health

# Predict quotation
curl -X POST http://localhost:5001/predict \
  -H "Content-Type: application/json" \
  -d '{
    "eventType": "Wedding",
    "tier": "Luxury",
    "guestCount": 150,
    "location": "Outdoor",
    "date": "2026-05-15"
  }'
```

### Test with Postman:

1. Create new request: `POST http://localhost:5001/predict`
2. Set header: `Content-Type: application/json`
3. Add JSON body with event details
4. Send request

## 🔗 Integration with Backend

The Node.js backend calls this service:

```javascript
const response = await axios.post(`${AI_SERVICE_URL}/predict`, {
  eventType: 'Wedding',
  tier: 'Luxury',
  guestCount: 150,
  location: 'Outdoor',
  date: '2026-05-15'
});

const prediction = response.data.data;
// Use prediction.items, prediction.pricing, prediction.confidence
```

Set `AI_SERVICE_URL=http://localhost:5001` in backend `.env`

## 📝 Logs

Application logs are stored in:
- Console output (development)
- `logs/` directory (production)

## 🚀 Deployment

### Production Setup:

1. **Use production WSGI server (Gunicorn):**
   ```bash
   pip install gunicorn
   gunicorn -w 4 -b 0.0.0.0:5001 app:app
   ```

2. **Set environment variables:**
   ```bash
   export FLASK_ENV=production
   export FLASK_DEBUG=False
   ```

3. **Use process manager (PM2, systemd):**
   ```bash
   # PM2 example
   pm2 start app.py --name ai-service --interpreter python3
   ```

## 🛠️ Troubleshooting

### Service won't start:
- Check Python version: `python3 --version` (requires 3.9+)
- Verify dependencies: `pip list`
- Check port 5001 availability: `lsof -i :5001`

### Predictions are inaccurate:
- Review inventory data in `data/inventory.json`
- Check event type spelling (case-sensitive)
- Verify guest count is reasonable (1-1000)

### Low confidence scores:
- Normal for uncommon event types
- Add more inventory items for better selection
- Check if ML model is loaded (`GET /model/info`)

## 📚 Future Enhancements

- [ ] Train ML model with historical quotation data
- [ ] Add distance-based transport calculation
- [ ] Implement recommendation engine
- [ ] Add real-time stock availability check
- [ ] Support for custom item bundles
- [ ] Multi-language support

## 📞 Support

For issues or questions:
- Check backend logs: `logs/`
- Review API responses for error details
- Contact: info@dedunufestival.com

---

**Dedunu Festival Goods Suppliers**  
No. 110/A, Convent Road, Kochchikade  
Tel: 031-2275437, 0777-202336
