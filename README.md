# Compi - Your Competitive Programming Scheduler

## Features

- Fetches contests from Codeforces, LeetCode, and AtCoder
- Google Calendar integration with automatic event creation
- Chrome extension for easy access
- User-friendly dashboard and settings pages
- Admin panel for contest management
- Supabase for user data and contest storage
- Vercel Cron job running every 3 days
- OAuth 2.0 authentication with Google
- Row-level security for user privacy

---

## Tech Stack

**Frontend:**
- Next.js 14 (App Router)
- React 19
- Supabase (Database)
- Tailwind CSS

**Backend:**
- Next.js 14 API Routes
- Google Calendar API
- Vercel Cron Jobs

**Extension:**
- Manifest V3
- React
- Chrome Storage API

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
---

## API Endpoints

### Frontend Endpoints (Next.js)
- `GET /api/health` - Health check
- `GET /api/contests` - Fetch all contests
- `POST /api/auth/google/start` - Start OAuth
- `POST /api/calendar/add` - Add contest to calendar
- `POST /api/cron/sync` - Trigger cron manually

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
