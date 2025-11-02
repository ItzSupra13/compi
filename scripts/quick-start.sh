#!/bin/bash

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}=====================================${NC}"
echo -e "${BLUE}Contest Reminders - Quick Start${NC}"
echo -e "${BLUE}=====================================${NC}\n"

# Check if .env.local exists
if [ ! -f .env.local ]; then
  echo -e "${YELLOW}⚠ .env.local not found${NC}"
  echo "Creating from template..."
  cp .env.local.example .env.local
  echo -e "${GREEN}✓ Created .env.local${NC}"
  echo -e "${YELLOW}Please edit .env.local with your credentials${NC}\n"
  exit 1
fi

# Check if node_modules exists
if [ ! -d node_modules ]; then
  echo -e "${BLUE}Installing dependencies...${NC}"
  npm install --save-exact
  echo -e "${GREEN}✓ Dependencies installed${NC}\n"
fi

# Check if backend is running
echo -e "${BLUE}Starting backend...${NC}"
npm run dev &
BACKEND_PID=$!

# Wait for server to start
sleep 3

# Test health endpoint
echo -e "${BLUE}Testing health endpoint...${NC}"
if curl -s http://localhost:3000/api/health > /dev/null; then
  echo -e "${GREEN}✓ Backend is running${NC}\n"
else
  echo -e "${YELLOW}✗ Backend failed to start${NC}"
  kill $BACKEND_PID
  exit 1
fi

# Run tests
echo -e "${BLUE}Running API tests...${NC}"
npm run test:api

echo -e "\n${GREEN}=====================================${NC}"
echo -e "${GREEN}✓ Setup Complete!${NC}"
echo -e "${GREEN}=====================================${NC}"
echo -e "${BLUE}Next steps:${NC}"
echo -e "1. Open http://localhost:3000 in your browser"
echo -e "2. Build extension: cd extension && npm run build"
echo -e "3. Load in Chrome: chrome://extensions/ → Load unpacked → extension/dist"
echo -e "4. Test extension popup and OAuth flow"
echo -e "${BLUE}=====================================${NC}\n"
