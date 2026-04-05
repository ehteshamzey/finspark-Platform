#!/bin/bash
set -e

echo "🚀 FinSpark Setup Script"
echo "========================"

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is required but not installed."
    exit 1
fi

# Check Node
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is required but not installed."
    exit 1
fi

echo "✅ Python and Node.js detected"

# Copy env file
if [ ! -f .env ]; then
    cp .env.local .env
    echo "✅ Created .env file from .env.local"
fi

# Setup backend
echo ""
echo "📦 Installing backend dependencies..."
cd backend
pip install -q -r requirements.txt --break-system-packages 2>/dev/null || pip install -q -r requirements.txt
python seed_data.py
cd ..
echo "✅ Backend ready"

# Setup frontend
echo ""
echo "📦 Installing frontend dependencies..."
cd frontend
npm install --force > /dev/null 2>&1
cd ..
echo "✅ Frontend ready"

echo ""
echo "🎉 Setup complete!"
echo ""
echo "📝 Next steps:"
echo "   1. Add your ANTHROPIC_API_KEY to .env (optional, for AI features)"
echo "   2. Start backend:  cd backend && uvicorn main:app --reload"
echo "   3. Start frontend: cd frontend && npm run dev"
echo "   4. Open: http://localhost:5173"
echo ""
