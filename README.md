# YouTube Analytics Dashboard

Dashboard for YouTube channel analytics built with:

- YouTube Data API v3
- YouTube Analytics API
- Google OAuth 2.0
- Node.js
- Vanilla JavaScript
- Chart.js

## Features

### Public Analytics
- Channel information
- Subscribers count
- Total views
- Video count
- Latest videos

### Deep Analytics (Google OAuth)
- Watch time
- Average view duration
- Subscribers gained
- Private analytics access

## Authentication

Google OAuth 2.0 is used to access private YouTube Analytics data.

Required scopes:

- https://www.googleapis.com/auth/youtube.readonly
- https://www.googleapis.com/auth/yt-analytics.readonly

## Installation

```bash
npm install
```

Create `.env`

```env
PORT=3000

YOUTUBE_API_KEY=YOUR_API_KEY

GOOGLE_CLIENT_ID=YOUR_CLIENT_ID
GOOGLE_CLIENT_SECRET=YOUR_CLIENT_SECRET
GOOGLE_REDIRECT_URI=http://localhost:3000/oauth2callback
```

Run project

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Architecture

Frontend:
- HTML
- CSS
- Vanilla JavaScript
- Chart.js

Backend:
- Node.js
- Express
- Google OAuth

APIs:
- YouTube Data API v3
- YouTube Analytics API

## Future Improvements

- Multi-channel support
- Comments analytics
- Revenue analytics
- Audience demographics
- Real-time dashboard updates