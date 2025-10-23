# Supabase Database Setup

This directory contains the database schema and seed data for the Shadcn Admin AI application.

## Database Schema

The schema includes tables for:

- **User Profiles** - Extended user information
- **AI Models** - Available models from OpenRouter
- **Conversations & Messages** - Chat interface data
- **UI Generations** - v0 Clone generative UI components
- **Workflows** - Agent builder and workflow definitions
- **App Integrations** - Third-party service connections
- **MCP Servers** - Model Context Protocol servers
- **RAG Collections** - Document storage for retrieval

## Setup Instructions

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Note your project URL and anon key

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Run Migrations

#### Option A: Using Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and paste the contents of `schema.sql`
4. Execute the SQL
5. Copy and paste the contents of `seed.sql`
6. Execute the SQL

#### Option B: Using Supabase CLI

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push

# Seed the database
psql "postgresql://postgres:[password]@[host]:5432/postgres" -f supabase/seed.sql
```

## Row Level Security (RLS)

All tables have Row Level Security enabled. Users can only access their own data, with the following exceptions:

- AI models are publicly readable
- Public workflows can be viewed by anyone
- Workflow templates can be cloned by any user

## Storage Buckets

Create the following storage buckets in your Supabase project:

1. **user-uploads** (private)
   - For user file uploads
   - Policy: Users can upload and read their own files

2. **ui-previews** (public)
   - For generated UI component previews
   - Policy: Users can upload, anyone can read

## Functions

The schema includes several PostgreSQL functions:

- `handle_updated_at()` - Automatically updates `updated_at` timestamps
- `handle_new_user()` - Creates user profile on signup

## Indexes

Indexes are created on frequently queried columns to optimize performance:

- User queries (user_id, created_at)
- Conversation and message lookups
- Workflow and execution queries

## Next Steps

After setting up the database:

1. Test authentication by signing up a new user
2. Verify that the user profile is auto-created
3. Check that RLS policies are working correctly
4. Seed some test data for development
