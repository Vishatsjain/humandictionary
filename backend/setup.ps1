# Development Quick Start Script

Write-Host "🚀 IG Memory Bot - Backend Setup" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
if (-not (Test-Path .env)) {
    Write-Host "📝 Creating .env file from template..." -ForegroundColor Yellow
    Copy-Item .env.example .env
    Write-Host "✅ .env file created. Please edit it with your configuration." -ForegroundColor Green
    Write-Host ""
}

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found. Please install Node.js 20+ from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Check if Docker is installed
try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker version: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Docker not found. You'll need to install services manually or install Docker Desktop." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "📦 Choose your setup method:" -ForegroundColor Cyan
Write-Host "1. Docker Compose (Recommended - All services in containers)"
Write-Host "2. Manual (Install dependencies and run locally)"
Write-Host ""

$choice = Read-Host "Enter choice (1 or 2)"

if ($choice -eq "1") {
    Write-Host ""
    Write-Host "🐳 Starting with Docker Compose..." -ForegroundColor Cyan
    
    # Check if node_modules exists
    if (-not (Test-Path node_modules)) {
        Write-Host "📦 Installing npm dependencies..." -ForegroundColor Yellow
        npm install
    }
    
    Write-Host "🚀 Starting all services with Docker Compose..." -ForegroundColor Cyan
    docker-compose up -d
    
    Write-Host ""
    Write-Host "⏳ Waiting for services to start..." -ForegroundColor Yellow
    Start-Sleep -Seconds 5
    
    Write-Host ""
    Write-Host "✅ Services started!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📊 Service URLs:" -ForegroundColor Cyan
    Write-Host "  - Backend API:        http://localhost:3000" -ForegroundColor White
    Write-Host "  - Health Check:       http://localhost:3000/health" -ForegroundColor White
    Write-Host "  - Mock Instagram API: http://localhost:3001" -ForegroundColor White
    Write-Host "  - Meilisearch:        http://localhost:7700" -ForegroundColor White
    Write-Host "  - MinIO Console:      http://localhost:9001" -ForegroundColor White
    Write-Host "  - MongoDB:            mongodb://localhost:27017" -ForegroundColor White
    Write-Host "  - Redis:              localhost:6379" -ForegroundColor White
    Write-Host ""
    Write-Host "📝 View logs:" -ForegroundColor Cyan
    Write-Host "  docker-compose logs -f backend" -ForegroundColor Gray
    Write-Host "  docker-compose logs -f worker" -ForegroundColor Gray
    Write-Host ""
    Write-Host "🛑 Stop services:" -ForegroundColor Cyan
    Write-Host "  docker-compose down" -ForegroundColor Gray
    Write-Host ""
    
} elseif ($choice -eq "2") {
    Write-Host ""
    Write-Host "📦 Manual Setup" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Installing npm dependencies..." -ForegroundColor Yellow
    npm install
    
    Write-Host ""
    Write-Host "✅ Dependencies installed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "⚠️  Before running, ensure these services are running:" -ForegroundColor Yellow
    Write-Host "  1. MongoDB (port 27017)" -ForegroundColor White
    Write-Host "  2. Redis (port 6379)" -ForegroundColor White
    Write-Host "  3. Meilisearch (port 7700)" -ForegroundColor White
    Write-Host ""
    Write-Host "You can start these with Docker:" -ForegroundColor Cyan
    Write-Host "  docker-compose up -d mongodb redis meilisearch" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Then start the backend in separate terminals:" -ForegroundColor Cyan
    Write-Host "  Terminal 1: npm run mock-api    # Mock Instagram API" -ForegroundColor Gray
    Write-Host "  Terminal 2: npm run dev         # Backend server" -ForegroundColor Gray
    Write-Host "  Terminal 3: npm run worker      # Background worker" -ForegroundColor Gray
    Write-Host ""
    
} else {
    Write-Host "Invalid choice. Exiting." -ForegroundColor Red
    exit 1
}

Write-Host "📚 Next steps:" -ForegroundColor Cyan
Write-Host "  1. Check the health endpoint: http://localhost:3000/health" -ForegroundColor White
Write-Host "  2. Read API documentation: API_DOCUMENTATION.md" -ForegroundColor White
Write-Host "  3. Test with the mock Instagram API" -ForegroundColor White
Write-Host ""
Write-Host "Happy coding! 🎉" -ForegroundColor Green
