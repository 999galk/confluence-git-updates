#!/bin/bash
set -euo pipefail

# Hide .env.local and .env.production during build
ENV_LOCAL_BAK=".env.local.__bak__$(date +%s)"
ENV_PROD_BAK=".env.production.__bak__$(date +%s)"

if [ -f ".env.local" ]; then mv .env.local "$ENV_LOCAL_BAK"; fi
if [ -f ".env.production" ]; then mv .env.production "$ENV_PROD_BAK"; fi

restore_env_files(){
  [ -f "$ENV_LOCAL_BAK" ] && mv "$ENV_LOCAL_BAK" .env.local || true
  [ -f "$ENV_PROD_BAK" ] && mv "$ENV_PROD_BAK" .env.production || true
}
trap restore_env_files EXIT

echo "🧹 Cleaning previous STAGING build artifacts..."
rm -rf .next deploy-package Archive.zip generated/adoption-client

echo "📦 Installing production deps (STAGING)..."
npm ci --omit=dev

echo "🧬 Prisma generate (main) [STAGING]..."
npx prisma generate
echo "🧬 Prisma generate (adoption) [STAGING]..."
npx prisma generate --schema=prisma/adoption/schema.prisma

# Build-time env
if [ -f ".env.staging" ]; then
  echo "🔐 Using .env.staging for build-time (copied to .env)..."
  cp .env.staging .env
fi

echo "🔨 Building Next (standalone) [STAGING]..."
npm run build

# Guard
[ -d ".next/standalone" ] || { echo "❌ .next/standalone not found"; exit 1; }

echo "📁 Creating deploy-package structure [STAGING]..."
rm -rf deploy-package
mkdir -p deploy-package/.next deploy-package/node_modules

# Official layout
echo "📦 Copying standalone bundle → deploy-package/.next/standalone [STAGING]..."
cp -a .next/standalone deploy-package/.next/
echo "🌀 Copying Next.js runtime files → deploy-package/.next/ [STAGING]..."
cp -a .next/static deploy-package/.next/
cp -a .next/server deploy-package/.next/
cp .next/BUILD_ID .next/routes-manifest.json deploy-package/.next/
[ -f .next/build-manifest.json ] && cp .next/build-manifest.json deploy-package/.next/
[ -f .next/app-build-manifest.json ] && cp .next/app-build-manifest.json deploy-package/.next/
[ -f .next/client-reference-manifest.json ] && cp .next/client-reference-manifest.json deploy-package/.next/
[ -f .next/server-reference-manifest.json ] && cp .next/server-reference-manifest.json deploy-package/.next/
[ -f .next/font-manifest.json ] && cp .next/font-manifest.json deploy-package/.next/
[ -f .next/react-loadable-manifest.json ] && cp .next/react-loadable-manifest.json deploy-package/.next/
[ -f .next/middleware-manifest.json ] && cp .next/middleware-manifest.json deploy-package/.next/
[ -f .next/prerender-manifest.json ] && cp .next/prerender-manifest.json deploy-package/.next/

# ✅ Symlink for distDir expected by standalone
(
  cd deploy-package/.next/standalone
  [ -e .next ] || ln -s ../ .next
)

# ✅ Put public where standalone expects it
if [ -d "public" ]; then
  echo "🌐 Copying public → deploy-package/.next/standalone/public [STAGING]..."
  mkdir -p deploy-package/.next/standalone/public
  cp -a public/. deploy-package/.next/standalone/public/
fi

# Procfile: bind to EB’s default upstream port (8080)
echo "⚙️ Writing Procfile [STAGING]..."
echo "web: PORT=8080 node .next/standalone/server.js" > deploy-package/Procfile

# Nginx: serve /_next/static/* directly from disk (no proxy). No public locations.
mkdir -p deploy-package/.platform/nginx/conf.d/elasticbeanstalk
cat > deploy-package/.platform/nginx/conf.d/elasticbeanstalk/next-static.conf <<'EOF'
# Serve Next.js build assets directly from disk
location ^~ /_next/static/ {
  alias /var/app/current/.next/static/;
  access_log off;
  expires 1y;
  add_header Cache-Control "public, immutable";
  try_files $uri =404;
}
EOF

# 🔼 Nginx: raise upload/body limit for multipart (PDFs, etc.)
# Works on EB Amazon Linux 2/2023 Node platforms.
mkdir -p deploy-package/.platform/nginx/conf.d
cat > deploy-package/.platform/nginx/conf.d/00_uploads.conf <<'EOF'
# Allow larger request bodies (PDF uploads, etc.)
client_max_body_size 50M;

# Optional: reduce proxy buffering of large multipart uploads
proxy_request_buffering off;

# Optional (tune as needed)
client_body_buffer_size 8M;
client_body_timeout 120s;

# If you see "upstream response is buffered to a temporary file ...",
# you can try:
# proxy_buffering off;
# proxy_buffers 8 512k;
# proxy_buffer_size 512k;
# proxy_busy_buffers_size 1M;
# proxy_max_temp_file_size 0;
EOF

# 🔼 Nginx: raise header buffer limits (avoid 400 on large Cookie headers)
cat > deploy-package/.platform/nginx/conf.d/10_large_headers.conf <<'EOF'
client_header_buffer_size 16k;
large_client_header_buffers 8 64k;
EOF

echo "📋 Copying package.json and lockfile [STAGING]..."
cp package.json deploy-package/
[ -f package-lock.json ] && cp package-lock.json deploy-package/

# Minimal runtime deps
echo "📦 Adding required runtime dependencies [STAGING]..."
[ -d node_modules/dotenv ] && cp -R node_modules/dotenv deploy-package/node_modules/ || true
[ -d node_modules/@prisma ] && cp -R node_modules/@prisma deploy-package/node_modules/ || true
[ -d node_modules/.prisma ] && cp -R node_modules/.prisma deploy-package/node_modules/ || true
[ -d node_modules/mysql2 ] && cp -R node_modules/mysql2 deploy-package/node_modules/ || true

# Runtime env on instance
if [ -f ".env.staging" ]; then
  echo "🔐 Copying .env.staging → deploy-package/.env"
  cp .env.staging deploy-package/.env
fi

echo "📝 Writing .npmrc to omit devDependencies [STAGING]..."
echo "omit=dev" > deploy-package/.npmrc

echo "📚 Zipping deploy-package → Archive.zip [STAGING]..."
cd deploy-package && zip -9 -r ../Archive.zip . && cd ..

echo "✅ STAGING Archive.zip ready (PORT=8080; standalone sees /public; Nginx serves /_next/static from disk; upload/body/header limits raised)."
