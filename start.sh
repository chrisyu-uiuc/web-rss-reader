#!/bin/bash

# Simple script to start the RSS Reader with CORS enabled

echo "🚀 Starting RSS Reader..."
echo ""

# Check if http-server is installed
if ! command -v http-server &> /dev/null; then
    echo "📦 http-server not found. Installing..."
    npm install
    echo ""
fi

echo "🌐 Starting server with CORS enabled on http://localhost:8080"
echo "⚠️  CORS headers are enabled - RSS feeds will work without a proxy!"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

npx http-server -p 8080 --cors -c-1
