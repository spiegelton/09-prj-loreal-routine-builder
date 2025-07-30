# Cloudflare Workers Setup Guide

This guide will help you set up a Cloudflare Worker to securely handle OpenAI API calls for your L'Oréal Routine Builder app.

## Prerequisites

1. A Cloudflare account (free tier is sufficient)
2. An OpenAI API key
3. Basic understanding of JavaScript

## Step 1: Create a Cloudflare Account

1. Go to [https://cloudflare.com](https://cloudflare.com)
2. Click "Sign Up" and create a free account
3. Verify your email address

## Step 2: Access Cloudflare Workers

1. Log into your Cloudflare dashboard
2. Click on "Workers & Pages" in the left sidebar
3. Click "Create application"
4. Choose "Create Worker"

## Step 3: Create Your Worker

1. Give your worker a name (e.g., `loreal-routine-builder`)
2. Click "Deploy"
3. Once deployed, click "Edit code" to modify the worker

## Step 4: Replace Worker Code

Replace the default worker code with the content from `cloudflare-worker.js` in this project:

```javascript
// The worker code is already provided in cloudflare-worker.js
// Copy and paste that entire file into your Cloudflare Worker editor
```

## Step 5: Add Environment Variables (Secrets)

1. In your worker editor, click on "Settings" tab
2. Go to "Variables" section
3. Add a new environment variable:
   - **Name**: `OPENAI_API_KEY`
   - **Value**: Your actual OpenAI API key (starts with `sk-`)
   - **Type**: Select "Encrypt" to keep it secure

## Step 6: Save and Deploy

1. Click "Save and Deploy"
2. Your worker will be available at: `https://your-worker-name.your-subdomain.workers.dev`

## Step 7: Update Your App Configuration

1. Copy your worker URL
2. Update the `CLOUDFLARE_WORKER_URL` in your `secrets.js` file:

```javascript
const CONFIG = {
  CLOUDFLARE_WORKER_URL: "https://your-actual-worker-url.workers.dev/chat",
  // Remove the OPENAI_API_KEY when using Cloudflare Workers
};
```

## Step 8: Test Your Setup

1. Open your app in a browser
2. Select some products
3. Click "Generate Routine"
4. If everything is set up correctly, you should receive an AI-generated routine

## Important Security Notes

- ✅ **DO**: Store your OpenAI API key as an encrypted environment variable in Cloudflare
- ✅ **DO**: Use the Cloudflare Worker endpoint in production
- ❌ **DON'T**: Expose your OpenAI API key in client-side code
- ❌ **DON'T**: Commit API keys to version control

## Troubleshooting

### Worker Not Responding

- Check that your worker is deployed and the URL is correct
- Verify the environment variable `OPENAI_API_KEY` is set

### CORS Errors

- The worker includes CORS headers, but make sure you're calling the correct endpoint

### API Key Issues

- Ensure your OpenAI API key is valid and has sufficient credits
- Check that the environment variable name matches exactly: `OPENAI_API_KEY`

### Rate Limiting

- Cloudflare Workers have usage limits on the free tier
- Consider upgrading if you expect high traffic

## Free Tier Limits

Cloudflare Workers free tier includes:

- 100,000 requests per day
- 10ms of CPU time per request
- 128MB memory per request

This should be sufficient for most development and small-scale production use.

## Alternative: Local Development

For local development only, you can temporarily use the OpenAI API key directly in `secrets.js`, but remember to:

1. Never commit the real API key to version control
2. Switch to Cloudflare Workers before deploying to production
3. Remove the `OPENAI_API_KEY` from `secrets.js` when using Cloudflare Workers

## Need Help?

- [Cloudflare Workers Documentation](https://developers.cloudflare.com/workers/)
- [OpenAI API Documentation](https://platform.openai.com/docs/)
- Check the browser console for error messages
