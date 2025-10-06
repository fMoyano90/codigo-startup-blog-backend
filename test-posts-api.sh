#!/bin/bash

# Posts API Test Script
# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

API_URL="http://localhost:3000"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}Posts API Testing Script${NC}"
echo -e "${BLUE}========================================${NC}"

# Step 1: Create Admin User
echo -e "\n${BLUE}1. Creating admin user...${NC}"
ADMIN_RESPONSE=$(curl -s -X POST "$API_URL/admin/users" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "blogger@test.com",
    "password": "blogger123",
    "name": "Test Blogger"
  }')

echo "$ADMIN_RESPONSE" | jq .

ADMIN_ID=$(echo "$ADMIN_RESPONSE" | jq -r '.id')
echo -e "${GREEN}Admin ID: $ADMIN_ID${NC}"

# Step 2: Login
echo -e "\n${BLUE}2. Logging in...${NC}"
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "blogger@test.com",
    "password": "blogger123"
  }')

echo "$LOGIN_RESPONSE" | jq .

TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.access_token')
echo -e "${GREEN}Token: $TOKEN${NC}"

# Step 3: Create a test image file
echo -e "\n${BLUE}3. Creating test images...${NC}"
# Create a simple 1x1 PNG image
BANNER_FILE="/tmp/test-banner.png"
THUMBNAIL_FILE="/tmp/test-thumbnail.png"

# Create minimal valid PNG files (1x1 pixel)
echo -ne '\x89\x50\x4e\x47\x0d\x0a\x1a\x0a\x00\x00\x00\x0d\x49\x48\x44\x52\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90\x77\x53\xde\x00\x00\x00\x0c\x49\x44\x41\x54\x08\xd7\x63\xf8\xff\xff\x3f\x00\x05\xfe\x02\xfe\xdc\xcc\x59\xe7\x00\x00\x00\x00\x49\x45\x4e\x44\xae\x42\x60\x82' > "$BANNER_FILE"
echo -ne '\x89\x50\x4e\x47\x0d\x0a\x1a\x0a\x00\x00\x00\x0d\x49\x48\x44\x52\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90\x77\x53\xde\x00\x00\x00\x0c\x49\x44\x41\x54\x08\xd7\x63\xf8\xff\xff\x3f\x00\x05\xfe\x02\xfe\xdc\xcc\x59\xe7\x00\x00\x00\x00\x49\x45\x4e\x44\xae\x42\x60\x82' > "$THUMBNAIL_FILE"

echo -e "${GREEN}Test images created${NC}"

# Step 4: Upload Images
echo -e "\n${BLUE}4. Uploading images...${NC}"
UPLOAD_RESPONSE=$(curl -s -X POST "$API_URL/posts/upload-images" \
  -H "Authorization: Bearer $TOKEN" \
  -F "banner=@$BANNER_FILE" \
  -F "thumbnail=@$THUMBNAIL_FILE")

echo "$UPLOAD_RESPONSE" | jq .

BANNER_URL=$(echo "$UPLOAD_RESPONSE" | jq -r '.bannerUrl')
THUMBNAIL_URL=$(echo "$UPLOAD_RESPONSE" | jq -r '.thumbnailUrl')

echo -e "${GREEN}Banner URL: $BANNER_URL${NC}"
echo -e "${GREEN}Thumbnail URL: $THUMBNAIL_URL${NC}"

# Step 5: Create Post
echo -e "\n${BLUE}5. Creating a blog post...${NC}"
POST_RESPONSE=$(curl -s -X POST "$API_URL/posts" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"title\": \"Mi Primer Artículo de Prueba\",
    \"content\": \"<h1>Introducción</h1><p>Este es el contenido completo de mi primer artículo de prueba. Aquí voy a hablar sobre tecnología y desarrollo.</p><h2>Sección 2</h2><p>Más contenido interesante aquí...</p>\",
    \"excerpt\": \"Este es un artículo de prueba para demostrar la funcionalidad del blog\",
    \"authorId\": \"$ADMIN_ID\",
    \"bannerImageUrl\": \"$BANNER_URL\",
    \"thumbnailImageUrl\": \"$THUMBNAIL_URL\"
  }")

echo "$POST_RESPONSE" | jq .

POST_ID=$(echo "$POST_RESPONSE" | jq -r '.id')
POST_SLUG=$(echo "$POST_RESPONSE" | jq -r '.slug')

echo -e "${GREEN}Post ID: $POST_ID${NC}"
echo -e "${GREEN}Post Slug: $POST_SLUG${NC}"

# Step 6: Get All Posts
echo -e "\n${BLUE}6. Getting all posts (page 1)...${NC}"
curl -s "$API_URL/posts?page=1&limit=10" | jq .

# Step 7: Get Post by Slug
echo -e "\n${BLUE}7. Getting post by slug ($POST_SLUG)...${NC}"
curl -s "$API_URL/posts/$POST_SLUG" | jq .

# Step 8: Get Post by ID
echo -e "\n${BLUE}8. Getting post by ID ($POST_ID)...${NC}"
curl -s "$API_URL/posts/$POST_ID" | jq .

# Step 9: Update Post (publish it)
echo -e "\n${BLUE}9. Publishing the post...${NC}"
UPDATE_RESPONSE=$(curl -s -X PUT "$API_URL/posts/$POST_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "isPublished": true
  }')

echo "$UPDATE_RESPONSE" | jq .

# Step 10: Update Post content
echo -e "\n${BLUE}10. Updating post content...${NC}"
UPDATE_RESPONSE_2=$(curl -s -X PUT "$API_URL/posts/$POST_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Mi Artículo Actualizado",
    "excerpt": "Descripción actualizada del artículo"
  }')

echo "$UPDATE_RESPONSE_2" | jq .

NEW_SLUG=$(echo "$UPDATE_RESPONSE_2" | jq -r '.slug')
echo -e "${GREEN}New Slug: $NEW_SLUG${NC}"

# Step 11: Create another post
echo -e "\n${BLUE}11. Creating a second post...${NC}"
POST2_RESPONSE=$(curl -s -X POST "$API_URL/posts" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"title\": \"Segundo Artículo sobre NestJS\",
    \"content\": \"<p>Este es mi segundo artículo donde explico cómo usar NestJS para crear APIs.</p>\",
    \"excerpt\": \"Aprende a crear APIs con NestJS\",
    \"authorId\": \"$ADMIN_ID\"
  }")

echo "$POST2_RESPONSE" | jq .

POST2_ID=$(echo "$POST2_RESPONSE" | jq -r '.id')

# Step 12: Get All Posts again (should have 2)
echo -e "\n${BLUE}12. Getting all posts (should show 2 posts)...${NC}"
curl -s "$API_URL/posts?page=1&limit=10" | jq .

# Step 13: Delete second post
echo -e "\n${BLUE}13. Deleting the second post...${NC}"
DELETE_RESPONSE=$(curl -s -X DELETE "$API_URL/posts/$POST2_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -w "\nHTTP Status: %{http_code}\n")

echo "$DELETE_RESPONSE"

# Step 14: Verify deletion
echo -e "\n${BLUE}14. Verifying deletion (should show 1 post)...${NC}"
curl -s "$API_URL/posts?page=1&limit=10" | jq .

# Cleanup
rm -f "$BANNER_FILE" "$THUMBNAIL_FILE"

echo -e "\n${GREEN}========================================${NC}"
echo -e "${GREEN}All tests completed!${NC}"
echo -e "${GREEN}========================================${NC}"
