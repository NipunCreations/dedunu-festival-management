#!/bin/bash

# Dedunu Festival Goods - System Startup Script
# This script starts both the AI service and Backend API

echo "🚀 Starting Dedunu Festival Goods System"
echo "========================================"

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if MongoDB is running
echo -e "\n${YELLOW}Checking MongoDB...${NC}"
if pgrep -x "mongod" > /dev/null; then
    echo -e "${GREEN}✓ MongoDB is running${NC}"
else
    echo -e "${RED}✗ MongoDB is not running${NC}"
    echo "Please start MongoDB first:"
    echo "  brew services start mongodb-community"
    exit 1
fi

# Start AI Service
echo -e "\n${YELLOW}Starting AI Quotation Service...${NC}"
cd ai-service
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

source venv/bin/activate
pip install -r requirements.txt -q

if [ ! -f ".env" ]; then
    cp .env.example .env
fi

echo "Starting Flask app on port 5001..."
python app.py > ai-service.log 2>&1 &
AI_PID=$!
echo $AI_PID > ai-service.pid
echo -e "${GREEN}✓ AI Service started (PID: $AI_PID)${NC}"
echo "  Logs: ai-service/ai-service.log"

# Wait for AI service to start
sleep 3

# Test AI service
if curl -s http://localhost:5001/health > /dev/null; then
    echo -e "${GREEN}✓ AI Service is responding${NC}"
else
    echo -e "${RED}✗ AI Service failed to start${NC}"
    kill $AI_PID 2>/dev/null
    exit 1
fi

# Start Backend
echo -e "\n${YELLOW}Starting Backend API...${NC}"
cd ../backend

if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install -q
fi

if [ ! -f ".env" ]; then
    cp .env.example .env
    echo -e "${YELLOW}⚠ Please configure backend/.env file${NC}"
fi

echo "Starting Express server on port 5000..."
npm run dev > backend.log 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > backend.pid
echo -e "${GREEN}✓ Backend started (PID: $BACKEND_PID)${NC}"
echo "  Logs: backend/backend.log"

# Wait for backend to start
sleep 3

# Test backend
if curl -s http://localhost:5000/api/health > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Backend is responding${NC}"
else
    echo -e "${YELLOW}⚠ Backend may still be starting...${NC}"
fi

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}✅ System Started Successfully!${NC}"
echo -e "${GREEN}========================================${NC}"

echo -e "\n📡 Service URLs:"
echo "  AI Service:  http://localhost:5001"
echo "  Backend API: http://localhost:5000"

echo -e "\n📝 Logs:"
echo "  AI Service:  tail -f ai-service/ai-service.log"
echo "  Backend:     tail -f backend/backend.log"

echo -e "\n🛑 To stop services:"
echo "  kill \$(cat ai-service/ai-service.pid)"
echo "  kill \$(cat backend/backend.pid)"
echo "  Or run: ./stop.sh"

echo -e "\n🧪 Test the system:"
echo "  curl http://localhost:5001/health"
echo "  curl http://localhost:5000/api/health"

echo -e "\n🎯 Test AI prediction:"
echo "  curl -X POST http://localhost:5001/predict \\"
echo "    -H 'Content-Type: application/json' \\"
echo "    -d '{\"eventType\":\"Wedding\",\"tier\":\"Luxury\",\"guestCount\":150,\"location\":\"Outdoor\",\"date\":\"2026-05-15\"}'"

cd ..
