# SHIV — The Eternal Within

A cinematic journal experience built with React, Vite, and Express. The homepage is a six-image scroll sequence; the Shiva artwork is imagery, not a 3D character model. The Trishul opens paths to Memories, Creation, Explore, and the author Dashboard.

Stories are stored in MongoDB Atlas, with article photos stored in GridFS. The editor keeps a browser copy for recovery. Deleted stories stay in the Dashboard Archive for 10 days; restoring is available during that period, and permanent deletion removes the article and its GridFS photos. The site has no account or login flow and is intended for one author.

## Run locally

```sh
npm ci
cp .env.example .env
# Set MONGODB_URI to your Atlas connection string in .env.
npm run dev
```

Keep `.env` private; Git ignores it. In Atlas, allow connections from the Render service's outbound IP ranges. The article API has no authentication, so protect the deployed site with an access layer before exposing it publicly.

## Free deployment on Render

The repository includes `render.yaml`, configured for Render's free web-service plan. Create a free MongoDB Atlas cluster, then in Render choose **New → Blueprint** and connect this repository. Render will read the Blueprint, build the Vite site, and start the Express server.

Set `MONGODB_URI` as a secret environment value in Render using the Atlas connection string. The Blueprint sets `MONGODB_DB=shiv`; Render supplies `PORT`. In Atlas, create a database user and allow the Render service's outbound IP ranges in the project's Network Access list. When `/api/health` reports healthy, open the Render URL.

Free Render web services spin down after 15 minutes without traffic, so the first request after a pause can take about a minute. Their local filesystem is ephemeral; this app stores article data and photos in MongoDB Atlas so they persist across restarts. Free services are intended for testing and hobby projects, not production. Atlas free clusters have usage and configuration limits.

The default `render.yaml` region is Singapore. To deploy in another Render region, change the `region` field before creating the service.

## Vercel

This project uses a persistent Express server for both the API and Vite's built frontend. Render is the ready-to-deploy option through the supplied Blueprint. Vercel can host Express as a Function, but this server entrypoint currently starts a listener and is not configured as a Vercel Function; deploying it to Vercel needs a serverless entrypoint and routing setup first.
