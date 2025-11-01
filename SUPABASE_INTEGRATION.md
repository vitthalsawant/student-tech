# LearnSphere - Supabase Integration Guide

## Overview
LearnSphere now uses **Supabase** for storing blogs and events data, while MongoDB continues to handle AI-generated topics and quizzes.

## Database Architecture

### Supabase (PostgreSQL)
- **blogs** - Community blog posts
- **blog_comments** - Comments on blog posts
- **events** - Tech events and meetups

### MongoDB
- **topics** - AI-generated learning topics
- **quizzes** - AI-generated quiz questions
- **scores** - User quiz submissions and scores

## Supabase Configuration

### Credentials (already configured in `/app/backend/.env`)
```
SUPABASE_URL=https://gkhkpiripeoidtkkdwpy.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Tables Schema

#### 1. blogs
```sql
id              UUID (Primary Key)
title           TEXT
content         TEXT
author_name     TEXT
tags            TEXT[] (Array)
likes           INTEGER (Default: 0)
created_at      TIMESTAMP WITH TIME ZONE
```

#### 2. blog_comments
```sql
id              UUID (Primary Key)
blog_id         UUID (Foreign Key → blogs.id)
author_name     TEXT
content         TEXT
created_at      TIMESTAMP WITH TIME ZONE
```

#### 3. events
```sql
id                  UUID (Primary Key)
title               TEXT
date                DATE
city                TEXT
venue               TEXT
description         TEXT
registration_link   TEXT (Optional)
created_at          TIMESTAMP WITH TIME ZONE
```

## API Endpoints using Supabase

### Blogs
- `GET /api/blogs` - Fetch all blogs
- `GET /api/blogs?tag=Python` - Filter by tag
- `POST /api/blogs` - Create new blog
- `POST /api/blogs/{id}/like` - Like a blog
- `POST /api/blogs/{id}/comment` - Add comment

### Events
- `GET /api/events` - Fetch all events
- `GET /api/events?city=San Francisco` - Filter by city
- `POST /api/events` - Create new event

## Setup Instructions

### 1. Run SQL Schema (Already Done)
The SQL schema file is located at `/app/supabase_schema.sql`. It creates:
- All three tables (blogs, blog_comments, events)
- Indexes for better performance
- Row Level Security (RLS) policies for public access
- Foreign key relationships

### 2. Verify Tables in Supabase Dashboard
1. Go to: https://supabase.com/dashboard/project/gkhkpiripeoidtkkdwpy
2. Navigate to: Database → Tables
3. You should see: `blogs`, `blog_comments`, `events`

### 3. View Data
- **Table Editor**: Database → Tables → Select a table
- **SQL Editor**: Run custom queries
- **API Documentation**: Auto-generated API docs in Settings → API

## Testing Results

✅ **All tests passed:**
- Blog creation and retrieval
- Blog like functionality
- Event creation and retrieval
- City-based event filtering
- Frontend integration working perfectly

## Security Features

### Row Level Security (RLS)
- **Enabled** on all tables
- Public read/write access (no authentication required)
- Policies can be tightened later if authentication is added

### API Access
- Using Supabase **anon/public key** for client-side access
- All queries go through Supabase's secure API layer
- UUID-based IDs prevent sequential ID attacks

## Backup & Recovery

### Supabase Automatic Backups
- Point-in-time recovery available
- Daily backups retained based on your plan
- Access via: Dashboard → Database → Backups

### Export Data
```bash
# Using Supabase CLI
supabase db dump --db-url postgresql://[YOUR-CONNECTION-STRING]
```

## Monitoring

### View Realtime Data
Supabase Dashboard → Database → Tables → View any table

### API Logs
Dashboard → Logs → API Logs

### Performance
- Indexes created on frequently queried columns
- Query optimization via Supabase's built-in tools

## Migration Notes

### What Changed
- **Before**: Blogs and events stored in MongoDB
- **After**: Blogs and events stored in Supabase PostgreSQL
- **Unchanged**: Topics, quizzes, and scores remain in MongoDB (for AI integration)

### Why This Architecture?
1. **Supabase**: Perfect for structured relational data (blogs with comments, events)
2. **MongoDB**: Great for flexible AI-generated content (topics, quizzes)
3. **Best of both worlds**: Use the right database for each use case

## Next Steps (Optional Enhancements)

### 1. Add Authentication
- Enable Supabase Auth
- Add user management
- Restrict blog/event creation to authenticated users

### 2. Real-time Features
- Use Supabase Realtime subscriptions
- Live updates for new blogs/events
- Real-time like counts

### 3. Advanced Features
- Full-text search using PostgreSQL
- Blog categories and tags taxonomy
- Event RSVP tracking
- User profiles and avatars

### 4. Service Role Key (Recommended)
- Use service role key for admin operations
- Add to `.env` as `SUPABASE_SERVICE_KEY`
- Use for operations requiring elevated privileges

## Support

### Supabase Resources
- Dashboard: https://supabase.com/dashboard
- Documentation: https://supabase.com/docs
- Community: https://github.com/supabase/supabase/discussions

### LearnSphere Integration
- SQL Schema: `/app/supabase_schema.sql`
- Backend Code: `/app/backend/server.py`
- Configuration: `/app/backend/.env`

## Summary

✅ **Supabase integration complete and tested**
✅ **All blog and event features working**
✅ **Database tables created with proper security**
✅ **Frontend displaying Supabase data correctly**
✅ **Hybrid architecture (Supabase + MongoDB) operational**
