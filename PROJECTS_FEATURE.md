# Open Source Projects Feature - Complete Guide

## Overview
The Projects page allows users to showcase their open source projects with **live website previews** displayed directly in cards.

## Features ✨

### 1. Live Preview in Cards
- Website preview shown in **264px height box** at the top of each card
- Similar structure to event cards (consistent height/width)
- Iframe loads the live website directly
- "Open" button to view in new tab

### 2. Project Information
- **Title** with project type badge (web, mobile, library, tool)
- **Author name** 
- **Description** (limited to 2 lines)
- **Tech stack** badges (shows first 4, "+X more" if needed)
- **GitHub link** button
- **Like & View counters**

### 3. Card Layout
- **2-column grid** on desktop (md:grid-cols-2)
- **Single column** on mobile
- **Consistent card height** with overflow hidden
- Preview box: 264px height with iframe

## Database Schema

### Projects Table
```sql
id                  UUID (Primary Key)
title               TEXT
description         TEXT  
github_link         TEXT (required)
live_preview_link   TEXT (optional)
tech_stack          TEXT[] (array)
author_name         TEXT
project_type        TEXT (web/mobile/library/tool/other)
likes               INTEGER (default: 0)
views               INTEGER (default: 0)
created_at          TIMESTAMP
```

## API Endpoints

### GET /api/projects
Fetch all projects
- **Query params**: `skip`, `limit`, `tech`
- **Returns**: Array of projects

### GET /api/projects/{id}
Get single project (increments view count)
- **Returns**: Project object with incremented views

### POST /api/projects
Create new project
- **Body**: ProjectCreate model
- **Returns**: Created project

### POST /api/projects/{id}/like
Like a project
- **Returns**: Updated like count

## Frontend Components

### ProjectsPage.js
Main page component with:
- Grid layout for project cards
- Create project dialog
- Less intro text (shortened description)

### ProjectCard Component
Individual project card with:
- **Live preview iframe** (if link provided)
- Project details
- Tech stack badges (limit 4 visible)
- Like/view stats
- GitHub button

## Setup Instructions

### 1. Run SQL Schema
```bash
# File location: /app/supabase_projects_schema.sql

# Go to Supabase Dashboard:
https://supabase.com/dashboard/project/gkhkpiripeoidtkkdwpy/editor

# Run the SQL to create:
- projects table
- project_comments table
- indexes
- RLS policies
```

### 2. Test the Feature
Once SQL is run, the page will show projects with live previews!

## Design Details

### Card Structure (Similar to Events)
```
┌─────────────────────────────────┐
│  Live Preview Box (264px)       │
│  [iframe with website]          │
│  [Open button overlay]          │
├─────────────────────────────────┤
│  Title              [Type Badge]│
│  By Author Name                 │
│  Description (2 lines max)      │
│  [Tech] [Stack] [Badges]        │
│  ❤️ 0  👁 0         [GitHub]    │
└─────────────────────────────────┘
```

### Key Improvements
✅ **Live preview directly in card** (no modal needed)
✅ **Shortened intro text** 
✅ **Event-style box structure** with consistent dimensions
✅ **Better visual hierarchy**
✅ **Compact tech stack display** (max 4 badges)
✅ **Clean, professional layout**

## Usage Example

### Share a Project
1. Click "Share Project" button
2. Fill in:
   - Project Title
   - Your Name  
   - Description
   - GitHub Link (required)
   - Live Preview Link (optional)
   - Tech Stack (comma-separated)
   - Project Type
3. Submit

### View Projects
- Browse grid of projects
- See live preview of websites
- Click "Open" to view full site in new tab
- Like projects and view stats
- Click GitHub to visit repository

## Tech Stack
- **Backend**: FastAPI + Supabase
- **Frontend**: React with Shadcn UI
- **Preview**: iframe with sandbox security
- **Layout**: Responsive grid (1 col mobile, 2 col desktop)

## Security
- iframe uses `sandbox` attribute for security
- Allows: scripts, same-origin, forms, popups
- Lazy loading for performance
- RLS policies for public access

## Files Created/Modified
- `/app/supabase_projects_schema.sql` - Database schema
- `/app/backend/server.py` - API endpoints added
- `/app/frontend/src/pages/ProjectsPage.js` - Main page
- `/app/frontend/src/App.js` - Route added
- `/app/frontend/src/components/Header.js` - Navigation updated
- `/app/frontend/src/components/Footer.js` - Link added
- `/app/frontend/src/pages/LandingPage.js` - Feature card added
