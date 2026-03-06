#!/bin/bash

# Dedunu Festival Goods - System Stop Script

echo "🛑 Stopping Dedunu Festival Goods System"
echo "========================================"

# Stop AI Service
if [ -f "ai-service/ai-service.pid" ]; then
    AI_PID=$(cat ai-service/ai-service.pid)
    if kill -0 $AI_PID 2>/dev/null; then
        echo "Stopping AI Service (PID: $AI_PID)..."
        kill $AI_PID
        rm ai-service/ai-service.pid
        echo "✓ AI Service stopped"
    else
        echo "AI Service not running"
        rm ai-service/ai-service.pid
    fi
else
    echo "AI Service PID file not found"
fi

# Stop Backend
if [ -f "backend/backend.pid" ]; then
    BACKEND_PID=$(cat backend/backend.pid)
    if kill -0 $BACKEND_PID 2>/dev/null; then
        echo "Stopping Backend (PID: $BACKEND_PID)..."
        kill $BACKEND_PID
        rm backend/backend.pid
        echo "✓ Backend stopped"
    else
        echo "Backend not running"
        rm backend/backend.pid
    fi
else
    echo "Backend PID file not found"
fi

# Kill any remaining processes on ports 5000 and 5001
echo ""
echo "Checking for processes on ports 5000 and 5001..."

if lsof -ti:5001 > /dev/null 2>&1; then
    echo "Killing processes on port 5001..."
    kill -9 $(lsof -ti:5001) 2>/dev/null
fi

if lsof -ti:5000 > /dev/null 2>&1; then
    echo "Killing processes on port 5000..."
    kill -9 $(lsof -ti:5000) 2>/dev/null
fi

echo ""
echo "✅ All services stopped"
