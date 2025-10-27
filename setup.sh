#!/bin/bash

# TypeSpec Figma Dual Emitter - Quick Start Script
# This script helps you get started with the extension

echo "🚀 TypeSpec Figma Dual Emitter - Quick Start"
echo "============================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed."
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm version: $(npm --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install --legacy-peer-deps

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    echo "💡 Try running: npm install --legacy-peer-deps"
    exit 1
fi

echo "✅ Dependencies installed successfully"
echo ""

# Compile the extension
echo "🔨 Compiling TypeScript..."
npm run compile

if [ $? -ne 0 ]; then
    echo "❌ Compilation failed"
    exit 1
fi

echo "✅ Compilation successful"
echo ""

# Success message
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Press F5 in VS Code to launch Extension Development Host"
echo "2. Open a workspace/folder in the Extension Host"
echo "3. Use Command Palette (Cmd+Shift+P / Ctrl+Shift+P)"
echo "4. Try these commands:"
echo "   - TypeSpec: Import from Figma (Interactive)"
echo "   - TypeSpec: Import Figma Design"
echo "   - TypeSpec: Generate Dual Spec (OpenAPI + MCP)"
echo "   - TypeSpec: Preview OpenAPI Spec"
echo "   - TypeSpec: Preview MCP Spec"
echo ""
echo "📖 Documentation:"
echo "   - README.md - Overview and features"
echo "   - USAGE.md - Detailed usage guide"
echo "   - DEVELOPMENT.md - Developer documentation"
echo "   - PROJECT_SUMMARY.md - Complete project summary"
echo ""
echo "Happy coding! 🎨 → 📝 → 🔌"
