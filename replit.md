# ProConnect - Professional Community Platform

## Overview
ProConnect is a members-only content platform for professional communities. Members can access exclusive content, job opportunities, networking events, and connect with other professionals based on their membership tier.

## Membership Tiers
- **Student ($50/year)**: Access to articles, recorded webinars, job browsing, basic directory
- **Professional ($200/year)**: All Student features + live webinars, job posting, full directory, messaging
- **Executive ($500/year)**: All Professional features + executive roundtables, mentorship, featured profile

## Core Features
1. **Gated Content Library**: Articles, videos, webinars locked by membership level
2. **Job Board**: Browse and post jobs (posting requires Professional+)
3. **Events**: Register for member-only events and webinars
4. **Member Directory**: Networking with visibility settings
5. **Profile Management**: Public profile with skills, bio, social links

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI, TanStack Query
- **Backend**: Express.js, PostgreSQL, Drizzle ORM
- **Auth**: Replit Auth (OpenID Connect)

## Project Structure
```
client/src/
├── components/        # Reusable UI components
├── pages/            # Page components
├── hooks/            # Custom React hooks
├── lib/              # Utilities and helpers
server/
├── index.ts          # Express server entry
├── routes.ts         # API routes
├── storage.ts        # Database operations
├── db.ts             # Database connection
├── seed.ts           # Demo data seeding
├── replit_integrations/  # Auth module
shared/
├── schema.ts         # Drizzle models & types
├── models/           # Auth models
```

## API Endpoints
- `GET /api/membership` - Get current user's membership
- `POST /api/membership/subscribe` - Subscribe to a tier (validated with Zod)
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile (validated with Zod)
- `GET /api/content` - Get all content (tier-filtered: body/video hidden for locked content)
- `GET /api/content/:id` - Get single content (403 if tier too low)
- `GET /api/jobs` - Get all jobs
- `POST /api/jobs` - Create a job (Professional+ only, validated with Zod)
- `GET /api/events` - Get all events
- `GET /api/events/registrations` - Get user's registrations
- `POST /api/events/:id/register` - Register for event (tier check)
- `DELETE /api/events/:id/register` - Unregister from event
- `GET /api/directory` - Get member directory (Student+ only)

## Access Control
- All API endpoints (except landing page) require authentication
- Content is filtered by tier: lower tiers see metadata but not full content
- Job posting requires Professional tier or higher
- Event registration respects minimum tier requirements
- All POST/PUT endpoints validate request body using Zod schemas

## Database Tables
- `users` - User accounts (from Replit Auth)
- `sessions` - Session storage
- `memberships` - User membership records
- `member_profiles` - Public profile info
- `content` - Articles, videos, webinars
- `jobs` - Job listings
- `events` - Events and webinars
- `event_registrations` - Event RSVPs

## Running the App
- `npm run dev` - Start development server
- `npm run db:push` - Push schema changes to database

## User Preferences
- Dark mode support enabled
- Professional blue color scheme
