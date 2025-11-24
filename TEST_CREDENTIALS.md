# IG Memory Bot - Test Credentials & Data

## 🔐 User Accounts

### User 1: Demo Traveler (Travel & Lifestyle)
- **Email**: `demo@igmemorybot.com`
- **Password**: `Demo123!@#`
- **Instagram**: `@demo_traveler`
- **Account Type**: Business
- **Posts**: 7 posts
- **Stories**: 2 active stories
- **Categories**: trip, birthday, new_job, graduation, wedding, selfie

**Content Includes**:
- Santorini sunset (trip)
- 30th birthday celebration
- First day at Tech Solutions Inc. (new_job)
- Swiss Alps hiking adventure (trip, carousel)
- Graduation with Master's in CS
- Engagement/wedding announcement
- Selfie portrait

---

### User 2: Foodie Lover (Food Enthusiast)
- **Email**: `test@example.com`
- **Password**: `Test123!@#`
- **Instagram**: `@foodie_lover`
- **Account Type**: Creator
- **Posts**: 3 posts
- **Stories**: 2 active stories
- **Categories**: food

**Content Includes**:
- Homemade Italian pasta
- Friday night pizza
- Weekend brunch with pancakes

---

## 📊 Database Stats

- **Total Users**: 2
- **Instagram Accounts**: 2
- **Total Posts**: 10
- **Total Stories**: 4 (expire in 19-23 hours)
- **Sync Jobs**: 2 (completed)

---

## 🎯 Test All Features

### 1. Authentication
- ✅ Login with both accounts
- ✅ Register new account
- ✅ Logout and re-login

### 2. Dashboard
- ✅ View stats (posts, stories, categories)
- ✅ See recent posts grid
- ✅ View Instagram account cards
- ✅ Trigger manual sync

### 3. Posts Page
- ✅ View all posts in grid mode
- ✅ Switch to list mode
- ✅ Filter by category (trip, birthday, new_job, food, etc.)
- ✅ Click post to view details modal
- ✅ See tags, OCR text, detected labels

### 4. Stories Page
- ✅ View active stories
- ✅ See expiration countdown
- ✅ View story categories

### 5. Search Page
- ✅ Search by keyword (e.g., "santorini", "birthday", "pizza")
- ✅ Filter by category
- ✅ Filter by date range
- ✅ View search results

### 6. Chat Page
- ✅ Ask natural language questions
  - "Show me my birthday posts"
  - "What did I post about food?"
  - "Find my trip photos"
  - "Show me posts from November"
- ⚠️ Requires LLM API key in Settings

### 7. Instagram Page
- ✅ View connected accounts
- ✅ See sync status and statistics
- ✅ Trigger manual sync
- ✅ View last sync time

### 8. Settings Page
- ✅ Update profile name
- ✅ Configure LLM provider (OpenAI/Custom)
- ✅ Set LLM API key
- ✅ Configure data retention
- ✅ Toggle OCR and auto-tagging
- ✅ Set sync frequency

---

## 🔍 Sample Search Queries

**Keywords**:
- "santorini" → Finds Greek island trip
- "birthday" → 30th birthday celebration
- "pizza" → Italian food posts
- "graduation" → Master's degree completion
- "swiss" → Alps hiking adventure

**Chat Queries** (requires LLM configured):
- "Show me my birthday posts"
- "What did I post last week?"
- "Find posts from my trip"
- "Show me all food posts"
- "What did I post about graduation?"

---

## 📸 Real Images

All posts now use real images from Unsplash:
- Travel: Santorini, Swiss Alps
- Food: Pasta, Pizza, Brunch
- Events: Birthday cake, Graduation, Engagement
- Lifestyle: Selfie portraits

---

## 🌐 Access URLs

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

---

## 🐛 Troubleshooting

**Chat not working?**
- Go to Settings
- Add your OpenAI API key
- Or use custom provider URL

**Images not loading?**
- Check internet connection (images from Unsplash)
- Refresh the page

**500 Errors?**
- Restart backend: `docker-compose restart backend`
- Check logs: `docker-compose logs backend`

---

## 📝 Notes

- Stories expire after 24 hours (simulated)
- OCR text extracted from images
- Auto-tagging with 80-90% confidence
- All passwords are hashed with bcrypt
- Instagram tokens encrypted with AES-256-GCM
