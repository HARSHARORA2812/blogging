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

## Deploy on Render

The repository includes `render.yaml`. Push this project to a GitHub repository, then in Render choose **New → Blueprint** and connect that repository. Render will read the Blueprint, build the Vite site, and start the Express server.

When prompted, enter `MONGODB_URI` as a secret environment value. Use the rotated database password, URL-encoded if it contains URI-reserved characters. The Blueprint sets `MONGODB_DB=shiv`; Render supplies `PORT`. Check the service's **Connect → Outbound** panel and add its IP ranges to the Atlas project's Network Access list. When `/api/health` reports healthy, open the Render URL.

The default `render.yaml` region is Singapore. To deploy in another Render region, change the `region` field before creating the service.

## Vercel

This project uses a persistent Express server for both the API and Vite's built frontend. Render is the ready-to-deploy option through the supplied Blueprint. Vercel can host Express as a Function, but this server entrypoint currently starts a listener and is not configured as a Vercel Function; deploying it to Vercel needs a serverless entrypoint and routing setup first.
