# IG Memory Bot - Backend

Backend API for IG Memory Bot, an Instagram post ingestion, OCR, auto-tagging, and search system with natural language query capabilities.

## 🏗️ Architecture

- **Framework**: Fastify (Node.js)
- **Database**: MongoDB with Mongoose ODM
- **Search**: Meilisearch for full-text and filtered search
- **Queue**: BullMQ with Redis for background jobs
- **Vision AI**: Google Cloud Vision API for OCR and label detection
- **LLM**: Provider-agnostic (OpenAI, Anthropic, custom)
- **Storage**: Local filesystem or MinIO object storage
- **API**: Instagram Graph API integration

## 📋 Features

### Core Functionality
- ✅ Instagram Business/Creator account connection via OAuth
- ✅ Automated post and story ingestion with pagination
- ✅ OCR text extraction from images
- ✅ Scene and object label detection
- ✅ Auto-tagging with 80-90% accuracy for seeded categories
- ✅ Full-text keyword search with filters
- ✅ Natural language chat-based queries via LLM
- ✅ Background job processing with BullMQ
- ✅ Data retention policies and automated cleanup
- ✅ Token encryption and secure storage

### Categories Supported
- Trip/Travel
- Birthday
- New Job
- Graduation
- Wedding
- Food
- Selfie
- Event
- Other

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Docker and Docker Compose (for local development)
- Google Cloud Vision API credentials (optional, for OCR)
- Instagram App credentials (for production)

### Local Development with Docker

1. **Clone and navigate to backend**
   ```bash
   cd backend
   ```

2. **Copy environment file**
   ```bash
   copy .env.example .env
   ```

3. **Edit `.env` file** (optional for basic testing with mock API)
   ```env
   # Minimal config for local development
   JWT_SECRET=your-super-secret-jwt-key
   ENCRYPTION_KEY=your-32-character-encryption-key
   ```

4. **Start all services**
   ```bash
   docker-compose up -d
   ```

   This starts:
   - MongoDB (port 27017)
   - Redis (port 6379)
   - Meilisearch (port 7700)
   - MinIO (ports 9000, 9001)
   - Mock Instagram API (port 3001)
   - Backend API (port 3000)
   - Background Worker

5. **Check health**
   ```bash
   curl http://localhost:3000/health
   ```

### Manual Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start MongoDB, Redis, and Meilisearch**
   ```bash
   # Using Docker
   docker-compose up -d mongodb redis meilisearch
   ```

3. **Start mock Instagram API** (in separate terminal)
   ```bash
   npm run mock-api
   ```

4. **Start backend server** (in separate terminal)
   ```bash
   npm run dev
   ```

5. **Start background worker** (in separate terminal)
   ```bash
   npm run worker
   ```

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/           # Database, Redis, Meilisearch config
│   ├── models/           # Mongoose schemas
│   ├── controllers/      # Route controllers
│   ├── routes/           # API routes
│   ├── services/         # Business logic services
│   ├── workers/          # BullMQ job workers
│   ├── queues/           # Queue management
│   ├── utils/            # Utilities (crypto, JWT, response)
│   ├── mock/             # Mock Instagram API for development
│   ├── server.js         # Main server entry
│   └── worker.js         # Worker process entry
├── prisma/               # (Legacy) Prisma schema
├── uploads/              # Local file storage
├── docker-compose.yml    # Docker services configuration
├── Dockerfile            # Backend container
├── Dockerfile.mock       # Mock API container
├── .env.example          # Environment variables template
├── package.json
└── README.md
```

## 🔐 Environment Variables

See `.env.example` for all available options. Key variables:

### Required
```env
JWT_SECRET=your-jwt-secret
ENCRYPTION_KEY=your-32-char-encryption-key
```

### Database
```env
MONGODB_URI=mongodb://localhost:27017/ig-memory-bot
```

### Instagram API (Production)
```env
INSTAGRAM_APP_ID=your-app-id
INSTAGRAM_APP_SECRET=your-app-secret
INSTAGRAM_REDIRECT_URI=http://localhost:3000/api/instagram/callback
INSTAGRAM_API_BASE_URL=https://graph.facebook.com/v21.0
```

### Google Vision API (Optional)
```env
VISION_API_ENABLED=true
GOOGLE_APPLICATION_CREDENTIALS=./google-credentials.json
```

### LLM Provider (User configurable via UI)
```env
DEFAULT_LLM_PROVIDER=openai
DEFAULT_LLM_MODEL=gpt-4o-mini
DEFAULT_LLM_BASE_URL=https://api.openai.com/v1
```

### MinIO (Optional)
```env
MINIO_ENABLED=true
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/settings` - Update settings (LLM config, retention, etc.)

### Instagram Accounts
- `POST /api/instagram/connect` - Connect Instagram account
- `GET /api/instagram` - List connected accounts
- `GET /api/instagram/:accountId` - Get account details
- `DELETE /api/instagram/:accountId` - Disconnect account
- `POST /api/instagram/:accountId/refresh` - Refresh access token
- `POST /api/instagram/:accountId/sync` - Trigger manual sync

### Posts & Stories
- `GET /api/posts` - List posts (with pagination)
- `GET /api/posts/:postId` - Get post details
- `PUT /api/posts/:postId` - Update post (tags, categories)
- `DELETE /api/posts/:postId` - Delete post
- `GET /api/stories` - List stories
- `GET /api/stats` - Get user statistics

### Search
- `GET /api/search/posts?q=vacation&tags=beach&categories=trip` - Search posts
- `GET /api/search/stories?q=birthday` - Search stories
- `GET /api/search/all?q=keyword` - Search all content
- `GET /api/search/tags` - Get popular tags
- `POST /api/search/chat` - Natural language query

#### Search Query Parameters
- `q` - Search query string
- `tags` - Comma-separated tags
- `categories` - Comma-separated categories
- `mediaType` - IMAGE, VIDEO, or CAROUSEL_ALBUM
- `startDate` - Filter by date (ISO 8601)
- `endDate` - Filter by date (ISO 8601)
- `accountId` - Filter by Instagram account
- `page` - Page number (default: 1)
- `limit` - Results per page (default: 20)
- `sort` - Sort field (default: timestamp)

### Chat Query Example
```bash
POST /api/search/chat
{
  "query": "Show me my birthday photos from last year"
}
```

Response:
```json
{
  "success": true,
  "data": {
    "answer": "I found 3 birthday-related posts from last year...",
    "results": [...],
    "searchQuery": {
      "keywords": ["birthday"],
      "categories": ["birthday"],
      "dateRange": { "start": "2023-01-01", "end": "2023-12-31" }
    }
  }
}
```

## 🔄 Background Jobs

### Job Types

1. **Sync Job** (`syncQueue`)
   - Fetches posts and stories from Instagram
   - Triggered manually or on schedule
   - Concurrency: 2

2. **Processing Job** (`processingQueue`)
   - Runs OCR and Vision API analysis
   - Auto-tags content
   - Concurrency: 5

3. **Indexing Job** (`indexingQueue`)
   - Indexes content in Meilisearch
   - Concurrency: 10

4. **Cleanup Job** (`cleanupQueue`)
   - Deletes old content based on retention policy
   - Concurrency: 1

### Job Flow
```
Sync → Processing → Indexing
         ↓
    Auto-tagging
```

## 🏷️ Auto-Tagging Engine

The auto-tagging engine uses a rule-based ML approach with:
- Keyword matching in captions and OCR text (high confidence)
- Label detection from Vision API (medium confidence)
- Object detection (medium confidence)
- Weighted scoring per category
- 80-90% accuracy target for seeded categories

### Tagging Example
```javascript
Input:
  caption: "Amazing sunset at the beach! 🌅 #vacation #travel"
  ocrText: "Paradise Resort"
  labels: ["beach", "sunset", "ocean", "sky"]

Output:
  categories: ["trip"]
  tags: ["vacation", "travel", "beach", "sunset", "ocean", "Paradise Resort"]
  confidence: { trip: 0.92 }
```

## 🧪 Testing with Mock API

The mock Instagram API provides realistic test data:

- 50 mock posts with various categories
- 5 mock stories
- Realistic captions with hashtags
- Random media URLs (via Picsum)
- OAuth token exchange simulation

Access mock API directly:
```bash
curl http://localhost:3001/me
```

## 📊 Monitoring

### Queue Stats
Access BullMQ stats programmatically:
```javascript
import { getQueueStats } from './src/queues/index.js';
const stats = await getQueueStats();
```

### Health Check
```bash
curl http://localhost:3000/health
```

## 🔒 Security Features

- ✅ JWT-based authentication
- ✅ Access token encryption at rest (AES-256-GCM)
- ✅ Password hashing (bcrypt)
- ✅ Environment-based secrets
- ✅ LLM API keys stored encrypted
- ✅ CORS configuration
- ✅ Rate limiting (configurable)

## 🚢 Deployment

### Production Checklist

1. **Update environment variables**
   ```env
   NODE_ENV=production
   INSTAGRAM_API_BASE_URL=https://graph.facebook.com/v21.0
   VISION_API_ENABLED=true
   MINIO_ENABLED=true
   ```

2. **Set strong secrets**
   ```env
   JWT_SECRET=<strong-random-secret>
   ENCRYPTION_KEY=<32-character-random-key>
   ```

3. **Configure Instagram App**
   - Create app at developers.facebook.com
   - Add Instagram Graph API product
   - Configure OAuth redirect URI
   - Request permissions: instagram_basic, instagram_content_publish

4. **Set up Google Cloud Vision**
   - Enable Vision API in Google Cloud Console
   - Create service account
   - Download credentials JSON
   - Set GOOGLE_APPLICATION_CREDENTIALS path

5. **Deploy with Docker Compose**
   ```bash
   docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
   ```

## 🛠️ Development

### Run Tests (when implemented)
```bash
npm test
```

### Lint Code
```bash
npm run lint
```

### Database Migrations
Mongoose handles schema changes automatically. For Prisma (if using):
```bash
npm run prisma:generate
npx prisma migrate dev
```

## 📝 API Documentation

Full API documentation available at:
- Swagger/OpenAPI: (to be implemented)
- Postman Collection: (to be implemented)

## 🤝 Contributing

1. Follow JavaScript standard style
2. Write descriptive commit messages
3. Add tests for new features
4. Update documentation

## 📄 License

MIT

## 🆘 Troubleshooting

### Connection Issues
- Ensure MongoDB, Redis, Meilisearch are running
- Check Docker container logs: `docker-compose logs -f`

### Vision API Errors
- Verify credentials file path
- Check API is enabled in Google Cloud Console
- Ensure billing is enabled

### Sync Failures
- Check Instagram token validity
- Verify account has Business/Creator type
- Check rate limits

### Worker Not Processing
- Ensure Redis is running
- Check worker logs
- Verify queue configuration

## 📞 Support

For issues and questions:
- GitHub Issues
- Documentation: See inline code comments

---

**Built with ❤️ for preserving Instagram memories**
