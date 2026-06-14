# YouTube Analytics Dashboard

MVP platform for YouTube channel analytics.

## Features

- YouTube Data API integration
- Public channel statistics
- Latest videos
- Latest comments
- Connected channels list
- Google OAuth login
- YouTube Analytics API endpoint for deep analytics
- Dashboard with charts

## Tech Stack

- Node.js
- Express
- Google APIs
- YouTube Data API v3
- YouTube Analytics API
- Chart.js
- HTML / CSS / JavaScript

## Setup

1. Install dependencies:

npm install

2. Create `.env` file:

PORT=3000
YOUTUBE_API_KEY=your_api_key
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/oauth2callback

3. Run project:

npm run dev

4. Open:

http://localhost:3000