# IG Memory Bot - API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

---

## Authentication Endpoints

### Register User
**POST** `/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "user_id",
      "email": "user@example.com",
      "name": "John Doe",
      "settings": { ... }
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Login
**POST** `/auth/login`

Authenticate and receive a JWT token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Get Profile
**GET** `/auth/profile` 🔒

Get current user profile.

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "email": "user@example.com",
    "name": "John Doe",
    "settings": {
      "llmProvider": "openai",
      "llmModel": "gpt-4o-mini",
      "retentionDays": 0,
      "autoSync": false,
      "enableOCR": true,
      "enableAutoTagging": true
    }
  }
}
```

### Update Profile
**PUT** `/auth/profile` 🔒

Update user profile (name only).

**Request Body:**
```json
{
  "name": "Jane Doe"
}
```

### Update Settings
**PUT** `/auth/settings` 🔒

Update user settings (LLM config, retention, etc.).

**Request Body:**
```json
{
  "llmProvider": "openai",
  "llmApiKey": "sk-...",
  "llmModel": "gpt-4o-mini",
  "llmBaseUrl": "https://api.openai.com/v1",
  "retentionDays": 365,
  "autoSync": false,
  "syncFrequency": "daily",
  "enableOCR": true,
  "enableAutoTagging": true
}
```

---

## Instagram Account Endpoints

### Connect Account
**POST** `/instagram/connect` 🔒

Connect an Instagram Business/Creator account.

**Request Body:**
```json
{
  "code": "instagram_oauth_code"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "Account connected successfully",
  "data": {
    "_id": "account_id",
    "igUserId": "17841400123456789",
    "username": "my_instagram",
    "accountType": "BUSINESS",
    "lastSyncStatus": "never",
    "isActive": true
  }
}
```

### List Accounts
**GET** `/instagram` 🔒

Get all connected Instagram accounts.

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "_id": "account_id",
      "username": "my_instagram",
      "accountType": "BUSINESS",
      "lastSyncAt": "2024-11-24T10:30:00Z",
      "lastSyncStatus": "success",
      "totalPostsSynced": 150
    }
  ]
}
```

### Get Account
**GET** `/instagram/:accountId` 🔒

Get details of a specific account.

### Disconnect Account
**DELETE** `/instagram/:accountId` 🔒

Disconnect an Instagram account.

### Refresh Token
**POST** `/instagram/:accountId/refresh` 🔒

Refresh the Instagram access token (long-lived tokens).

### Sync Account
**POST** `/instagram/:accountId/sync` 🔒

Trigger manual sync of posts and stories.

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Sync job started",
  "data": {
    "jobId": "sync-account_id-1732447800",
    "account": { ... }
  }
}
```

---

## Posts & Stories Endpoints

### List Posts
**GET** `/posts` 🔒

Get paginated list of posts.

**Query Parameters:**
- `accountId` (optional) - Filter by account
- `page` (default: 1) - Page number
- `limit` (default: 20) - Results per page
- `sort` (default: timestamp) - Sort field
- `order` (default: desc) - Sort order (asc/desc)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "_id": "post_id",
      "igPostId": "instagram_post_id",
      "username": "my_instagram",
      "caption": "Beautiful sunset! 🌅",
      "mediaType": "IMAGE",
      "thumbnailUrl": "https://...",
      "timestamp": "2024-11-20T18:00:00Z",
      "tags": ["sunset", "beach", "travel"],
      "categories": ["trip"],
      "ocrText": "Paradise Resort",
      "processingStatus": "completed"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasMore": true
  }
}
```

### Get Post
**GET** `/posts/:postId` 🔒

Get details of a specific post.

### Update Post
**PUT** `/posts/:postId` 🔒

Update post tags and categories.

**Request Body:**
```json
{
  "tags": ["sunset", "beach", "vacation", "memories"],
  "categories": ["trip", "selfie"]
}
```

### Delete Post
**DELETE** `/posts/:postId` 🔒

Delete a post (removes from DB and search index).

### List Stories
**GET** `/stories` 🔒

Get paginated list of stories (same query params as posts).

### Get Stats
**GET** `/stats` 🔒

Get user statistics.

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "totalPosts": 150,
    "totalStories": 25,
    "totalAccounts": 1,
    "processing": {
      "pending": 5,
      "completed": 145,
      "failed": 0
    },
    "recentSyncJobs": [...]
  }
}
```

---

## Search Endpoints

### Search Posts
**GET** `/search/posts` 🔒

Search posts with filters.

**Query Parameters:**
- `q` - Search query string (searches caption, OCR text, labels, tags)
- `tags` - Comma-separated tags (e.g., "beach,sunset")
- `categories` - Comma-separated categories (e.g., "trip,food")
- `mediaType` - Filter by type: IMAGE, VIDEO, CAROUSEL_ALBUM
- `startDate` - Filter by date (ISO 8601: 2024-01-01)
- `endDate` - Filter by date
- `accountId` - Filter by Instagram account
- `page` - Page number (default: 1)
- `limit` - Results per page (default: 20)
- `sort` - Sort field (default: timestamp)

**Example:**
```
GET /search/posts?q=vacation&tags=beach&categories=trip&startDate=2024-01-01
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Search completed",
  "data": [...],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 15
  }
}
```

### Search Stories
**GET** `/search/stories` 🔒

Search stories (same params as posts, minus mediaType).

### Search All
**GET** `/search/all` 🔒

Search both posts and stories.

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    { ..., "type": "post" },
    { ..., "type": "story" }
  ],
  "meta": {
    "total": 25,
    "posts": 20,
    "stories": 5
  }
}
```

### Get Popular Tags
**GET** `/search/tags` 🔒

Get most popular tags for the user.

**Query Parameters:**
- `limit` (default: 20) - Number of tags to return

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    { "tag": "travel", "count": 45 },
    { "tag": "food", "count": 38 },
    { "tag": "birthday", "count": 12 }
  ]
}
```

### Chat Query
**POST** `/search/chat` 🔒

Natural language query using LLM.

**Request Body:**
```json
{
  "query": "Show me my birthday photos from last year"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Chat query completed",
  "data": {
    "answer": "I found 3 birthday-related posts from last year. You celebrated with friends at a restaurant and received a beautiful cake. The posts were from March 15, 2023.",
    "results": [
      { /* post 1 */ },
      { /* post 2 */ },
      { /* post 3 */ }
    ],
    "searchQuery": {
      "keywords": ["birthday", "photos"],
      "tags": ["birthday", "celebration"],
      "categories": ["birthday"],
      "dateRange": {
        "start": "2023-01-01",
        "end": "2023-12-31"
      },
      "mediaType": "IMAGE"
    },
    "usage": {
      "prompt_tokens": 450,
      "completion_tokens": 85,
      "total_tokens": 535
    }
  }
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Human-readable error message",
  "details": { /* optional additional info */ }
}
```

### Common Error Codes

| Code | Status | Description |
|------|--------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid request data |
| `AUTH_ERROR` | 401 | Authentication required or failed |
| `USER_EXISTS` | 409 | User already registered |
| `INVALID_CREDENTIALS` | 401 | Wrong email or password |
| `USER_NOT_FOUND` | 404 | User not found |
| `ACCOUNT_NOT_FOUND` | 404 | Instagram account not found |
| `POST_NOT_FOUND` | 404 | Post not found |
| `LLM_NOT_CONFIGURED` | 400 | LLM API key not set in settings |
| `SEARCH_ERROR` | 500 | Search service error |
| `SERVER_ERROR` | 500 | Internal server error |

---

## Rate Limiting

Default limits (configurable via environment):
- 100 requests per minute per IP

---

## Webhooks (Future Enhancement)

Instagram webhooks for real-time updates will be added in a future version.

---

## Development Tools

### Health Check
**GET** `/health`

Check API health.

**Response:** `200 OK`
```json
{
  "status": "ok",
  "timestamp": "2024-11-24T12:00:00.000Z",
  "uptime": 3600.5
}
```

---

## Authentication Flow

### For Web Apps

1. Register or login to get JWT token
2. Store token securely (localStorage/sessionStorage)
3. Include token in all subsequent requests:
   ```javascript
   headers: {
     'Authorization': `Bearer ${token}`
   }
   ```

### Instagram OAuth Flow

1. Redirect user to Instagram OAuth:
   ```
   https://api.instagram.com/oauth/authorize?
     client_id={app-id}&
     redirect_uri={redirect-uri}&
     scope=instagram_basic,instagram_content_publish&
     response_type=code
   ```

2. Instagram redirects back with `code` parameter

3. Send code to `/api/instagram/connect`:
   ```javascript
   POST /api/instagram/connect
   { "code": "received_code" }
   ```

4. Backend exchanges code for access token, stores encrypted

5. Initial sync job starts automatically

---

## Best Practices

1. **Pagination**: Always use pagination for large result sets
2. **Token Refresh**: Refresh Instagram tokens before they expire (60 days)
3. **Error Handling**: Check `success` field in all responses
4. **Search**: Use specific filters to improve search performance
5. **Chat Queries**: Keep queries concise for better LLM responses
6. **Rate Limits**: Implement client-side rate limiting
7. **Security**: Never expose JWT tokens in URLs or logs

---

## SDK Examples

### JavaScript/Node.js

```javascript
const API_BASE = 'http://localhost:3000/api';
let authToken = null;

// Login
async function login(email, password) {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  const data = await response.json();
  if (data.success) {
    authToken = data.data.token;
  }
  return data;
}

// Search posts
async function searchPosts(query, filters = {}) {
  const params = new URLSearchParams({ q: query, ...filters });
  
  const response = await fetch(`${API_BASE}/search/posts?${params}`, {
    headers: { 'Authorization': `Bearer ${authToken}` }
  });
  
  return await response.json();
}

// Chat query
async function chatQuery(query) {
  const response = await fetch(`${API_BASE}/search/chat`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ query })
  });
  
  return await response.json();
}
```

### Python

```python
import requests

API_BASE = 'http://localhost:3000/api'
auth_token = None

def login(email, password):
    global auth_token
    response = requests.post(f'{API_BASE}/auth/login', json={
        'email': email,
        'password': password
    })
    data = response.json()
    if data['success']:
        auth_token = data['data']['token']
    return data

def search_posts(query, **filters):
    params = {'q': query, **filters}
    headers = {'Authorization': f'Bearer {auth_token}'}
    response = requests.get(f'{API_BASE}/search/posts', 
                           params=params, headers=headers)
    return response.json()

def chat_query(query):
    headers = {
        'Authorization': f'Bearer {auth_token}',
        'Content-Type': 'application/json'
    }
    response = requests.post(f'{API_BASE}/search/chat', 
                            json={'query': query}, headers=headers)
    return response.json()
```

---

🔒 = Requires authentication
