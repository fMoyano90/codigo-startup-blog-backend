#!/bin/bash

# Script para probar el backend del blog

echo "🚀 Probando el Backend del Blog - Código Startup"
echo "=================================================="
echo ""

# Verificar que el servidor está corriendo
echo "📡 Verificando que el servidor esté en ejecución..."
if ! curl -s http://localhost:3000 > /dev/null; then
    echo "❌ El servidor no está corriendo. Por favor ejecuta: npm run start:dev"
    exit 1
fi

echo "✅ Servidor detectado"
echo ""

# 1. Crear usuario administrador
echo "👤 Paso 1: Creando usuario administrador..."
CREATE_RESPONSE=$(curl -s -X POST http://localhost:3000/admin/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@codigostartup.com",
    "password": "Admin123!",
    "name": "Admin Principal"
  }')

echo "Respuesta: $CREATE_RESPONSE"
echo ""

# 2. Login
echo "🔑 Paso 2: Iniciando sesión..."
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@codigostartup.com",
    "password": "Admin123!"
  }')

echo "Respuesta: $LOGIN_RESPONSE"

# Extraer el token
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)

if [ -z "$TOKEN" ]; then
    echo "❌ No se pudo obtener el token. Verifica las credenciales."
    exit 1
fi

echo "✅ Token obtenido exitosamente"
echo ""

# 3. Obtener información del usuario
USER_ID=$(echo $LOGIN_RESPONSE | grep -o '"id":"[^"]*' | cut -d'"' -f4)

if [ ! -z "$USER_ID" ]; then
    echo "📋 Paso 3: Obteniendo información del usuario..."
    USER_INFO=$(curl -s -X GET "http://localhost:3000/admin/users/$USER_ID" \
      -H "Authorization: Bearer $TOKEN")
    
    echo "Respuesta: $USER_INFO"
    echo ""
fi

echo "✅ ¡Prueba completada exitosamente!"
echo ""
echo "📝 Puedes usar este token para hacer más peticiones:"
echo "Authorization: Bearer $TOKEN"
