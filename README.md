# Elfa International — Stock Fabric Inventory & Ordering Platform

B2B real-time inventory and ordering platform for Elfa International, Inc.

## Quick Start (Local Development)

```bash
cp .env.example .env          # Copy environment template
# Edit .env → set JWT_SECRET to a random 64-character string

npm install                    # Install dependencies
npx prisma db push             # Create database
npx prisma db seed             # Seed sample data
npm run dev                    # Start dev server → http://localhost:3000
```

## Default Accounts (after seed)

| Email              | Password    | Role     | Tier      |
|--------------------|-------------|----------|-----------|
| admin@elfa.com     | admin123    | Admin    | —         |
| buyer@demo.com     | buyer123    | Customer | Verified  |
| trusted@demo.com   | trusted123  | Customer | Trusted   |

⚠️ **Change these passwords immediately in production.**

## Deploy to Azure (Docker — Recommended)

```bash
# 1. Build image
docker build -t elfacr.azurecr.io/elfa-stock:latest .

# 2. Push to Azure Container Registry
az acr login --name elfacr
docker push elfacr.azurecr.io/elfa-stock:latest

# 3. Create App Service
az appservice plan create --name elfa-plan --resource-group elfa-rg --is-linux --sku B1 --location eastus
az webapp create --resource-group elfa-rg --plan elfa-plan --name elfa-stock \
  --deployment-container-image-name elfacr.azurecr.io/elfa-stock:latest

# 4. Set environment variables
az webapp config appsettings set --resource-group elfa-rg --name elfa-stock --settings \
  JWT_SECRET="your-secure-64-char-secret" \
  DATABASE_URL="file:/app/data/elfa.db" \
  NEXT_PUBLIC_SITE_URL="https://stock.elfainternational.net"

# 5. Add custom domain + SSL
# → Azure Portal > Web App > Custom domains > Add stock.elfainternational.net
# → DNS: CNAME record  stock → elfa-stock.azurewebsites.net
# → Enable free managed SSL certificate
```

## Updating After Deployment

```bash
docker build -t elfacr.azurecr.io/elfa-stock:latest .
docker push elfacr.azurecr.io/elfa-stock:latest
az webapp restart --resource-group elfa-rg --name elfa-stock
```

## Tech Stack

- **Framework:** Next.js 14 (App Router, standalone output)
- **Database:** SQLite via Prisma ORM
- **Auth:** JWT (jose) + HTTP-only cookies
- **Styling:** Tailwind CSS
- **Containerization:** Docker multi-stage build

## Full Documentation

See **DEPLOYMENT-GUIDE.docx** for complete step-by-step instructions including DNS setup, environment variables reference, admin panel guide, and troubleshooting.
