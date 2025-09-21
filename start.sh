#!/bin/bash

echo "Starting Dev Frech Server..."
echo

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed or not in PATH"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "WARNING: MongoDB is not running"
    echo "Please start MongoDB or use MongoDB Atlas"
    echo
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "ERROR: Failed to install dependencies"
        exit 1
    fi
    echo
fi

# Create necessary directories
mkdir -p uploads
mkdir -p repositories

# Start the server
echo "Starting server on http://localhost:5000"
echo "Press Ctrl+C to stop the server"
echo
npm start
