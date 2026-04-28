#!/bin/bash
echo "🚀 Starting DocIntel..."

# Start Django backend
cd backend
python manage.py runserver &
BACKEND_PID=$!
echo "✅ Backend running on http://localhost:8000 (PID: $BACKEND_PID)"

# Start React frontend
cd ../frontend
npm run dev &
FRONTEND_PID=$!
echo "✅ Frontend running on http://localhost:3000 (PID: $FRONTEND_PID)"

echo ""
echo "📌 Open http://localhost:3000 in your browser"
echo "📌 Press Ctrl+C to stop all servers"

wait
