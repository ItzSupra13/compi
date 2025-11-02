#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🧪 Contest Reminders Backend Testing Suite${NC}\n"

BACKEND_URL="http://localhost:3000"
CRON_SECRET=$(grep CRON_SECRET .env.local | cut -d '=' -f2)

# Test 1: Health Check
echo -e "${BLUE}Test 1: Health Check${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" $BACKEND_URL/api/health)
HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
BODY=$(echo "$RESPONSE" | head -n -1)

if [ "$HTTP_CODE" = "200" ]; then
  echo -e "${GREEN}✓ PASS${NC}"
  echo "Response: $BODY"
else
  echo -e "${RED}✗ FAIL${NC} (HTTP $HTTP_CODE)"
fi
echo ""

# Test 2: Contests Endpoint
echo -e "${BLUE}Test 2: Fetch Contests${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" $BACKEND_URL/api/contests)
HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
BODY=$(echo "$RESPONSE" | head -n -1)

if [ "$HTTP_CODE" = "200" ]; then
  echo -e "${GREEN}✓ PASS${NC}"
  CONTEST_COUNT=$(echo "$BODY" | grep -o '"count":[0-9]*' | cut -d ':' -f2)
  echo "Found $CONTEST_COUNT contests"
else
  echo -e "${RED}✗ FAIL${NC} (HTTP $HTTP_CODE)"
fi
echo ""

# Test 3: OAuth Start
echo -e "${BLUE}Test 3: OAuth Start${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
  -H "Content-Type: application/json" \
  -d '{"extensionId":"test-ext-123"}' \
  $BACKEND_URL/api/auth/google/start)
HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
BODY=$(echo "$RESPONSE" | head -n -1)

if [ "$HTTP_CODE" = "200" ]; then
  echo -e "${GREEN}✓ PASS${NC}"
  echo "Auth URL generated successfully"
else
  echo -e "${RED}✗ FAIL${NC} (HTTP $HTTP_CODE)"
  echo "Response: $BODY"
fi
echo ""

# Test 4: Cron Sync
echo -e "${BLUE}Test 4: Cron Sync (with secret)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
  -H "Authorization: Bearer $CRON_SECRET" \
  $BACKEND_URL/api/cron/sync)
HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)
BODY=$(echo "$RESPONSE" | head -n -1)

if [ "$HTTP_CODE" = "200" ]; then
  echo -e "${GREEN}✓ PASS${NC}"
  echo "Response: $BODY"
else
  echo -e "${RED}✗ FAIL${NC} (HTTP $HTTP_CODE)"
  echo "Response: $BODY"
fi
echo ""

# Test 5: Cron Sync without secret (should fail)
echo -e "${BLUE}Test 5: Cron Sync (without secret - should fail)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST \
  $BACKEND_URL/api/cron/sync)
HTTP_CODE=$(echo "$RESPONSE" | tail -n 1)

if [ "$HTTP_CODE" = "401" ]; then
  echo -e "${GREEN}✓ PASS${NC} (Correctly rejected)"
else
  echo -e "${RED}✗ FAIL${NC} (HTTP $HTTP_CODE, expected 401)"
fi
echo ""

echo -e "${BLUE}✅ Testing Complete!${NC}"
