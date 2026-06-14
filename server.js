require("dotenv").config();

const express = require("express");
const session = require("express-session");
const { google } = require("googleapis");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));

app.use(
  session({
    secret: "youtube-dashboard-secret",
    resave: false,
    saveUninitialized: true,
  })
);

const youtube = google.youtube({
  version: "v3",
  auth: process.env.YOUTUBE_API_KEY,
});

function createOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

app.get("/api/channel", async (req, res) => {
  try {
    const handle = (req.query.handle || "MrBeast").replace("@", "");

    const channelResponse = await youtube.channels.list({
      part: ["snippet", "statistics"],
      forHandle: handle,
    });

    const channel = channelResponse.data.items?.[0];

    if (!channel) {
      return res.status(404).json({ error: "Channel not found" });
    }

    const videosResponse = await youtube.search.list({
      part: ["snippet"],
      channelId: channel.id,
      order: "date",
      maxResults: 10,
      type: ["video"],
    });

    const videoIds = videosResponse.data.items
      .map((item) => item.id.videoId)
      .filter(Boolean);

    let comments = [];

    for (const videoId of videoIds.slice(0, 3)) {
      try {
        const commentsResponse = await youtube.commentThreads.list({
          part: ["snippet"],
          videoId,
          maxResults: 5,
          order: "time",
        });

        const videoComments = commentsResponse.data.items.map((item) => ({
          videoId,
          author:
            item.snippet.topLevelComment.snippet.authorDisplayName || "Unknown",
          text: item.snippet.topLevelComment.snippet.textDisplay || "",
          publishedAt: item.snippet.topLevelComment.snippet.publishedAt,
        }));

        comments.push(...videoComments);
      } catch {
        // Comments may be disabled for some videos
      }
    }

    res.json({
      channel: {
        id: channel.id,
        title: channel.snippet.title,
        thumbnail: channel.snippet.thumbnails.high.url,
        subscribers: channel.statistics.subscriberCount,
        views: channel.statistics.viewCount,
        videos: channel.statistics.videoCount,
      },
      latestVideos: videosResponse.data.items || [],
      comments,
    });
  } catch (error) {
    console.error("YouTube Data API error:", error.message);
    res.status(500).json({ error: "Failed to fetch channel data" });
  }
});

app.get("/auth/google", (req, res) => {
  const oauth2Client = createOAuthClient();

  const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [
      "https://www.googleapis.com/auth/youtube.readonly",
      "https://www.googleapis.com/auth/yt-analytics.readonly",
    ],
  });

  res.redirect(url);
});

app.get("/oauth2callback", async (req, res) => {
  try {
    const oauth2Client = createOAuthClient();
    const { code } = req.query;

    const { tokens } = await oauth2Client.getToken(code);
    req.session.tokens = tokens;

    res.redirect("/?auth=success");
  } catch (error) {
    console.error("OAuth error:", error.message);
    res.status(500).send("Google OAuth failed");
  }
});

app.get("/api/me/channel", async (req, res) => {
  try {
    if (!req.session.tokens) {
      return res.status(401).json({ error: "Google login required" });
    }

    const oauth2Client = createOAuthClient();
    oauth2Client.setCredentials(req.session.tokens);

    const authedYoutube = google.youtube({
      version: "v3",
      auth: oauth2Client,
    });

    const response = await authedYoutube.channels.list({
      part: ["snippet", "statistics"],
      mine: true,
    });

    const channel = response.data.items?.[0];

    if (!channel) {
      return res.status(404).json({ error: "No authorized YouTube channel found" });
    }

    res.json({
      id: channel.id,
      title: channel.snippet.title,
      subscribers: channel.statistics.subscriberCount,
      views: channel.statistics.viewCount,
      videos: channel.statistics.videoCount,
    });
  } catch (error) {
    console.error("Authorized channel error:", error.message);
    res.status(500).json({ error: "Failed to fetch authorized channel" });
  }
});

app.get("/api/analytics", async (req, res) => {
  try {
    if (!req.session.tokens) {
      return res.status(401).json({ error: "Google login required" });
    }

    const oauth2Client = createOAuthClient();
    oauth2Client.setCredentials(req.session.tokens);

    const youtubeAnalytics = google.youtubeAnalytics({
      version: "v2",
      auth: oauth2Client,
    });

    const today = new Date();
    const endDate = today.toISOString().split("T")[0];

    const start = new Date();
    start.setDate(today.getDate() - 365);
    const startDate = start.toISOString().split("T")[0];

    const result = await youtubeAnalytics.reports.query({
      ids: "channel==MINE",
      startDate,
      endDate,
      metrics:
        "views,estimatedMinutesWatched,averageViewDuration,subscribersGained",
      dimensions: "day",
      sort: "day",
    });

    const rows = result.data.rows || [];

    const totals = rows.reduce(
      (acc, row) => {
        acc.views += Number(row[1] || 0);
        acc.watchTime += Number(row[2] || 0);
        acc.avgDuration += Number(row[3] || 0);
        acc.subscribersGained += Number(row[4] || 0);
        return acc;
      },
      {
        views: 0,
        watchTime: 0,
        avgDuration: 0,
        subscribersGained: 0,
      }
    );

    res.json({
      startDate,
      endDate,
      totals: {
        views: totals.views,
        watchTime: totals.watchTime,
        averageViewDuration: rows.length
          ? Math.round(totals.avgDuration / rows.length)
          : 0,
        subscribersGained: totals.subscribersGained,
      },
      chart: rows.map((row) => ({
        date: row[0],
        views: Number(row[1] || 0),
      })),
    });
  } catch (error) {
    console.error("YouTube Analytics API error:", error.message);
    res.status(500).json({
      error: "Failed to fetch private analytics",
      details: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running: http://localhost:${PORT}`);
});