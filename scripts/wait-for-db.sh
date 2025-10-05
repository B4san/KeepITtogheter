#!/bin/bash

echo "Esperando a que PostgreSQL esté listo..."

max_attempts=30
attempt=0

while [ $attempt -lt $max_attempts ]; do
    if sudo docker exec keepittogheter-db pg_isready -U postgres > /dev/null 2>&1; then
        echo "✅ PostgreSQL está listo!"
        exit 0
    fi
    
    attempt=$((attempt + 1))
    echo "Intento $attempt/$max_attempts - PostgreSQL aún no está listo..."
    sleep 2
done

echo "❌ Timeout esperando PostgreSQL"
exit 1
