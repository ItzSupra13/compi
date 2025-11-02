# Contest Reminders - Full Stack Application

Complete setup for a Chrome extension + Next.js frontend + backend that automatically syncs programming contests to your Google Calendar.

**Latest Update:** Frontend with Supabase database integration complete. Full end-to-end application ready for testing.

---

## Quick Links

- **Getting Started:** Read [START_HERE.md](START_HERE.md)
- **Complete Setup:** Follow [SETUP_GUIDE.md](SETUP_GUIDE.md)
- **Frontend Development:** See [FRONTEND_SETUP.md](FRONTEND_SETUP.md)
- **Database Setup:** See [SUPABASE_SETUP.md](SUPABASE_SETUP.md)
- **Database Queries:** See [DATABASE_GUIDE.md](DATABASE_GUIDE.md)
- **Testing:** Run `./scripts/test-backend.sh`

---

## Features

- Fetches contests from Codeforces, LeetCode, and AtCoder
- Google Calendar integration with automatic event creation
- Chrome extension for easy access
- User-friendly dashboard and settings pages
- Admin panel for contest management
- Vercel KV storage for session data
- Supabase for user data and contest storage
- Vercel Cron job running every 3 days
- OAuth 2.0 authentication with Google
- Row-level security for user privacy

---

## Tech Stack

**Frontend:**
- Next.js 14 (App Router)
- React 19
- Supabase (Auth & Database)
- Tailwind CSS

**Backend:**
- Next.js 14 API Routes
- Vercel KV
- Google Calendar API
- Vercel Cron Jobs

**Extension:**
- Manifest V3
- React
- Chrome Storage API

---

## Project Structure

\`\`\`
├── app/                    # Frontend pages
│   ├── dashboard/          # Main dashboard
│   ├── settings/           # User settings
│   └── admin/              # Admin panel
├── api/                    # Backend API routes
├── components/             # Reusable components
├── lib/                    # Utilities
│   ├── supabase/          # Database clients
│   └── api-client.ts      # Backend communication
├── extension/             # Chrome extension
├── scripts/               # Database migrations & tests
├── SETUP_GUIDE.md         # Complete setup instructions
└── package.json
\`\`\`

---

## Getting Started (5 minutes)

1. **Read:** [START_HERE.md](START_HERE.md)
2. **Setup:** Follow [SETUP_GUIDE.md](SETUP_GUIDE.md)
3. **Develop:** Run `npm run dev`
4. **Test:** Run `./scripts/test-backend.sh`

---

## System Architecture

\`\`\`
┌─────────────────────────────────────────────────────────────┐
│                        Chrome Browser                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────────┐      ┌──────────────────┐           │
│  │   Extension      │◄────►│   Frontend       │           │
│  │  (Manifest V3)   │      │  (Next.js)       │           │
│  └────────┬─────────┘      └────────┬─────────┘           │
│           │                         │                      │
│           └─────────┬───────────────┘                      │
│                     │                                       │
│                 HTTPS API                                  │
│                     │                                       │
└─────────────────────┼───────────────────────────────────────┘
                      │
        ┌─────────────▼────────────────┐
        │    Backend (Next.js)         │
        │    Vercel Deployment         │
        ├──────────────────────────────┤
        │ • Contest APIs Integration   │
        │ • Google Calendar API        │
        │ • OAuth Authentication       │
        │ • Cron Jobs (every 3 days)   │
        └────────────┬────────┬────────┘
                     │        │
        ┌────────────▼──┐  ┌──▼──────────────┐
        │  Vercel KV    │  │    Supabase      │
        │  (Sessions)   │  │  (Users & Data)  │
        └───────────────┘  └──────────────────┘
\`\`\`

---

## Database Schema

### users
- Authenticated users with OAuth tokens
- Reminder preferences

### contests
- Programming contests from all sources
- Start times, duration, URLs

### user_settings
- Platform preferences (Codeforces, LeetCode, AtCoder)
- Auto-sync and email reminder settings

### synced_events
- Tracks which contests added to user's calendar
- Calendar event IDs for management

### admin_logs
- Audit trail for administrative actions

Full schema: See [DATABASE_GUIDE.md](DATABASE_GUIDE.md)

---

## API Endpoints

### Frontend Endpoints (Next.js)
- `GET /api/health` - Health check
- `GET /api/contests` - Fetch all contests
- `POST /api/auth/google/start` - Start OAuth
- `POST /api/calendar/add` - Add contest to calendar
- `POST /api/cron/sync` - Trigger cron manually

Full API reference: See [README.md](#api-endpoints) section below

---

## Setup Phases (Total: 90 minutes)

1. **Google OAuth** (5 min) - Create Google Cloud Project
2. **Supabase** (15 min) - Set up database
3. **Vercel KV** (5 min) - Create session storage
4. **Backend** (20 min) - Setup and test
5. **Frontend** (20 min) - Setup and test
6. **Extension** (15 min) - Build and load
7. **Integration** (10 min) - Full system test
8. **Deployment** (Optional, 10 min)

See [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed step-by-step instructions.

---

## Testing

### Run All Tests
\`\`\`bash
./scripts/test-backend.sh
\`\`\`

### Test Specific Endpoint
\`\`\`bash
# Health check
curl http://localhost:3000/api/health

# Get contests
curl http://localhost:3000/api/contests

# Test cron
CRON_SECRET=$(grep CRON_SECRET .env.local | cut -d '=' -f2)
curl -X POST http://localhost:3000/api/cron/sync \
  -H "Authorization: Bearer $CRON_SECRET"
\`\`\`

---

## Environment Variables

Required in `.env.local`:

\`\`\`env
# Google OAuth
GOOGLE_CLIENT_ID=your_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback

# Vercel KV
KV_REST_API_URL=https://your-kv-url.kv.vercel.sh
KV_REST_API_TOKEN=your_kv_token

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_key

# Security
CRON_SECRET=your_cron_secret
EXTENSION_ID=your_extension_id

# Backend
NEXT_PUBLIC_BACKEND_URL=http://localhost:3000
\`\`\`

---

## Deployment

### To Vercel

\`\`\`bash
# Deploy backend
npm install -g vercel
vercel deploy --prod

# Add environment variables
vercel env add GOOGLE_CLIENT_ID
vercel env add GOOGLE_CLIENT_SECRET
vercel env add SUPABASE_SERVICE_ROLE_KEY
# ... etc

# Update Google OAuth
# Add: https://your-project.vercel.app/api/auth/google/callback
\`\`\`

Full deployment guide: See [SETUP_GUIDE.md Phase 8](SETUP_GUIDE.md#phase-8-deployment)

---

## Common Issues

**Backend won't start**
- Check if port 3000 is in use: `lsof -i :3000`
- Kill the process: `kill -9 <PID>`

**Tests failing**
- Ensure backend is running
- Check all environment variables are set
- Check internet connection (APIs may be down)

**Frontend not connecting to backend**
- Verify `NEXT_PUBLIC_BACKEND_URL` is correct
- Check CORS headers
- Check browser console for errors

**Supabase connection issues**
- Verify API keys are correct
- Check `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Ensure database schema is created

See [DATABASE_GUIDE.md Troubleshooting](DATABASE_GUIDE.md#troubleshooting) for more help.

---

## Next Steps

1. **Start Local Development:** `npm run dev`
2. **Run Tests:** `./scripts/test-backend.sh`
3. **Build Extension:** `cd extension && npm run build`
4. **Deploy to Vercel:** `vercel deploy --prod`
5. **Submit to Chrome Web Store:** (Optional)

---

## Documentation

- **START_HERE.md** - Quick overview and navigation
- **SETUP_GUIDE.md** - Complete step-by-step setup (recommended)
- **FRONTEND_SETUP.md** - Frontend development guide
- **SUPABASE_SETUP.md** - Database configuration
- **DATABASE_GUIDE.md** - Schema and query reference
- **DEVELOPMENT.md** - Development tips and debugging
- **API_REFERENCE.md** - API documentation

---

## Contributing

To add new features:

1. Create a new branch
2. Update relevant files
3. Test locally: `npm run dev && ./scripts/test-backend.sh`
4. Update documentation
5. Submit PR

---

## Support

For issues or questions:

1. Check relevant documentation file
2. Review error message in console
3. Check browser DevTools (Network & Console tabs)
4. Review server logs
5. Check Supabase dashboard for data issues

---

## License

MIT

---

## Changelog

### Latest
- Added frontend with Supabase integration
- Created Dashboard, Settings, and Admin pages
- Implemented Row-level Security
- Added comprehensive database schema

### Previous
- Backend with Google Calendar integration
- Vercel KV for session storage
- Cron job for automatic contest sync
- Chrome extension (Manifest V3)

---

**Ready to get started?** Read [START_HERE.md](START_HERE.md) next!
