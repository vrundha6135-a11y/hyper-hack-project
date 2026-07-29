#!/bin/bash

echo ""
echo "========================================="
echo "  VARDAAN - Sign Language Platform Setup "
echo "========================================="
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js not found!"
    echo "Download from: https://nodejs.org"
    exit 1
fi
echo "✅ Node.js $(node --version) found"

# Install dependencies
echo ""
echo "Installing backend dependencies..."
cd backend
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: npm install failed"
    exit 1
fi
echo "✅ Dependencies installed"

# Start server
echo ""
echo "Starting VARDAAN server..."
echo ""
echo "  Backend: http://localhost:5000"
echo "  Open:    frontend/index.html in Chrome"
echo ""
echo "Press Ctrl+C to stop"
echo ""
npm start
