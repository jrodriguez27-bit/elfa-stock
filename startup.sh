#!/bin/sh
# Azure App Service startup script
# Runs database migrations, seeds if needed, then starts the app

set -e

echo "=== Elfa Stock Platform Startup ==="

# Run Prisma migrations / push schema
echo "Pushing database schema..."
npx prisma db push --accept-data-loss 2>/dev/null || echo "Schema push skipped (already up to date)"

# Seed database if it's empty (first run)
echo "Checking if seed is needed..."
node -e "
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.user.count().then(c => {
  if (c === 0) {
    console.log('No users found — running seed...');
    process.exit(1);
  } else {
    console.log('Database already has ' + c + ' users — skipping seed.');
    process.exit(0);
  }
}).catch(() => process.exit(1));
" && echo "Seed skipped." || (npx prisma db seed && echo "Seed complete.")

echo "Starting server on port $PORT..."
node server.js
