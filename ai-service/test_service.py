#!/usr/bin/env python3
"""
Simple test script for AI Quotation Service
"""

import requests
import json

# Service URL
BASE_URL = "http://localhost:5001"

def test_health():
    """Test health endpoint"""
    print("\n🔍 Testing Health Endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        print(f"Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_prediction():
    """Test prediction endpoint"""
    print("\n🎯 Testing Prediction Endpoint...")
    
    # Test data - Luxury Wedding
    test_data = {
        "eventType": "Wedding",
        "tier": "Luxury",
        "guestCount": 150,
        "location": "Outdoor",
        "date": "2026-05-15",
        "venue": "Hotel Grand Ballroom",
        "additionalRequirements": "Stage setup needed"
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/predict",
            json=test_data,
            headers={"Content-Type": "application/json"}
        )
        print(f"Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"\n✅ Prediction successful!")
            print(f"Confidence: {data['data']['confidence']}%")
            print(f"Total Items: {len(data['data']['items'])}")
            print(f"Total Price: Rs. {data['data']['pricing']['total']:,.2f}")
            print(f"\nSelected Items:")
            for item in data['data']['items'][:5]:  # Show first 5 items
                print(f"  - {item['name']}: {item['quantity']} × Rs.{item['unitPrice']} = Rs.{item['itemTotal']}")
            if len(data['data']['items']) > 5:
                print(f"  ... and {len(data['data']['items']) - 5} more items")
            
            print(f"\nPricing Breakdown:")
            print(f"  Subtotal: Rs. {data['data']['pricing']['subtotal']:,.2f}")
            print(f"  Transport: Rs. {data['data']['pricing']['transportCost']:,.2f}")
            print(f"  Setup: Rs. {data['data']['pricing']['setupCost']:,.2f}")
            print(f"  Total: Rs. {data['data']['pricing']['total']:,.2f}")
            return True
        else:
            print(f"❌ Error: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_model_info():
    """Test model info endpoint"""
    print("\n📊 Testing Model Info Endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/model/info")
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()['data']
            print(f"\nModel Type: {data['modelType']}")
            print(f"Inventory Items: {data['inventoryItems']}")
            print(f"Categories: {', '.join(data['categories'])}")
            print(f"Supported Event Types: {', '.join(data['supportedEventTypes'][:3])}...")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

if __name__ == "__main__":
    print("🚀 AI Quotation Service Test Suite")
    print("=" * 50)
    
    # Check if service is running
    print("\n⏳ Checking if service is running on port 5001...")
    
    results = []
    results.append(("Health Check", test_health()))
    results.append(("Prediction Test", test_prediction()))
    results.append(("Model Info Test", test_model_info()))
    
    print("\n" + "=" * 50)
    print("📋 Test Results Summary:")
    for test_name, passed in results:
        status = "✅ PASSED" if passed else "❌ FAILED"
        print(f"  {test_name}: {status}")
    
    all_passed = all(result[1] for result in results)
    if all_passed:
        print("\n🎉 All tests passed! AI service is working correctly.")
    else:
        print("\n⚠️  Some tests failed. Please check the service logs.")
