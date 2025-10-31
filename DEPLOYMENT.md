# Deployment & Environment Setup Guide

This guide explains how to set up environment variables and deploy MyBookReview to production.

## Environment Variables

Create a `.env` file in the project root with the following variables. Use `.env.example` as a template.

### Frontend Environment Variables

#### Sentry (Error Tracking)
- **`VITE_SENTRY_DSN`**: Sentry Data Source Name for error reporting
  - Get it from: https://sentry.io/organizations/YOUR-ORG/projects/
  - Format: `https://public-key@organization.ingest.sentry.io/project-id`
  - Leave empty to disable Sentry

#### Mixpanel (Analytics)
- **`VITE_MIXPANEL_PROJECT_TOKEN`**: Mixpanel project token for event tracking
  - Get it from: https://mixpanel.com/settings/projects/
  - Click your project → "Project Settings" → "Project Token"
  - **`VITE_MIXPANEL_USE_TUNNEL`**: Set to `true` if using Mixpanel's IP tunneling proxy (privacy feature)

#### Google Analytics
- **`VITE_GTAG_ID`**: Google Analytics 4 / Google Ads tracking ID
  - Get it from: https://marketingplatform.google.com/about/analytics/
  - Example format: `AW-0000000000` (for Google Ads) or `G-XXXXXXXXXX` (for GA4)
  - Leave empty to disable tracking

#### Application Configuration
- **`VITE_ENVIRONMENT`**: Current environment (`local`, `staging`, `production`)
- **`VITE_RELEASED_AT`**: ISO 8601 date when the release was built
- **`VITE_RELEASE_VERSION`**: Version number or commit SHA

### Cloudflare Workers Environment Variables

Set these in `wrangler.toml` or during deployment:

#### Goodreads Integration
- **`GOODREADS_JWT`**: JWT token for Goodreads API authentication
  - Required for Goodreads book search functionality
  - Obtain by authenticating against the Goodreads GraphQL API
  - Keep this secret - do not commit to repository
  
- **`GOODREADS_SESSION_COOKIES`**: Goodreads session cookies as JSON
  - Used for authenticated API requests
  - Format: `{"cookie_name": "value", ...}`
  - Keep this secret - do not commit to repository

## Local Development Setup

### 1. Clone the Repository
```bash
git clone https://github.com/1999/mybookreview.git
cd mybookreview
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Environment Variables
```bash
# Copy the template
cp .env.example .env

# Edit with your credentials
nano .env
```

Add the following:
- Sentry DSN (optional for development)
- Mixpanel token (optional for analytics)
- Google Analytics ID (optional for analytics)

### 4. Run Development Server
```bash
# Frontend only (no Cloudflare Functions)
npm run dev

# With Cloudflare Functions (requires 2 terminals)
# Terminal 1:
npm run watch:cloudflare

# Terminal 2:
npm run dev:cloudflare
```

Visit `http://localhost:5173` in your browser.

## Production Deployment

### Prerequisites
- Cloudflare Pages project connected to your GitHub repository
- Sentry project (optional but recommended)
- Mixpanel project (optional)
- Google Analytics 4 property (optional)
- Goodreads credentials if enabling book search (see instructions below)

### 1. Set GitHub Repository Secrets

Add the following to your GitHub repository settings under "Settings → Secrets and variables → Actions":

```
SENTRY_DSN              # Your Sentry DSN
SENTRY_AUTH_TOKEN       # Sentry authentication token for CI uploads
SENTRY_ORG              # Your Sentry organization slug
SENTRY_PROJECT          # Your Sentry project slug
MIXPANEL_PROJECT_TOKEN  # Your Mixpanel project token
GTAG_ID                 # Your Google Analytics tracking ID
GOODREADS_JWT           # (if using Goodreads) Goodreads API JWT token
GOODREADS_SESSION_COOKIES # (if using Goodreads) Goodreads session cookies as JSON
```

The CI/CD pipeline in `.github/workflows/ci.yml` uses these secrets to build and deploy.

### 2. Configure Cloudflare KV Namespaces

Two Cloudflare KV namespaces are required:

1. **`cross_device_sync`**: Stores WebRTC signaling data for device-to-device sync
2. **`goodreads`**: Caches Goodreads GraphQL API responses

Create these namespaces in your Cloudflare dashboard:
- Go to Workers & Pages → KV
- Click "Create namespace"
- Use the names above
- Update the namespace IDs in `wrangler.toml`:

```toml
[[kv_namespaces]]
binding = "cross_device_sync"
id = "your-production-namespace-id"
preview_id = "your-preview-namespace-id"

[[kv_namespaces]]
binding = "goodreads"
id = "your-production-namespace-id"
preview_id = "your-preview-namespace-id"
```

### 3. Deploy to Cloudflare Pages

```bash
# Build the project
npm run build

# Deploy using Wrangler CLI
npm run deploy
```

Or push to your connected GitHub branch - the CI/CD pipeline will deploy automatically.

## Goodreads API Setup (Optional)

To enable Goodreads book search:

1. **Obtain Goodreads Credentials**:
   - Authenticate against the Goodreads GraphQL API
   - Capture the JWT token from successful authentication
   - Export your session cookies

2. **Set Environment Variables**:
   ```bash
   # In .env.example / .env.local (local development)
   GOODREADS_JWT=your_jwt_token
   GOODREADS_SESSION_COOKIES={"your_cookie": "value"}
   ```

3. **In Production**:
   - Store credentials securely in Cloudflare Workers Secrets or GitHub Secrets
   - The CI/CD pipeline will inject them during deployment

## Security Best Practices

### DO ✓
- Keep `.env` files out of version control (already in `.gitignore`)
- Use environment variables for all sensitive data
- Rotate credentials regularly
- Use GitHub Secrets for production credentials
- Use Cloudflare Workers Secrets for server-side credentials
- Enable Sentry for production error tracking

### DON'T ✗
- Commit `.env` files to the repository
- Share credentials in commit messages or pull requests
- Store credentials in code comments
- Use the same credentials across environments
- Share production secrets in Slack, email, or unencrypted channels

## Troubleshooting

### "Unknown environment variable" error during build
- Check that all required variables are set in `.env` or GitHub Secrets
- Run `npm run typecheck` to validate configuration

### Sentry errors not appearing
- Verify `VITE_SENTRY_DSN` is correct
- Check that Sentry is enabled for your environment
- Check browser console for any Sentry initialization errors

### Goodreads search not working
- Verify `GOODREADS_JWT` and `GOODREADS_SESSION_COOKIES` are set in Cloudflare
- Check that the Goodreads API endpoint is accessible
- Review CloudFlare Workers logs for detailed errors

### KV sync failing
- Verify KV namespace IDs are correct in `wrangler.toml`
- Check Cloudflare dashboard for namespace status
- Review CloudFlare Workers logs

## Additional Resources

- [Sentry Documentation](https://docs.sentry.io/)
- [Mixpanel Documentation](https://docs.mixpanel.com/)
- [Google Analytics Documentation](https://support.google.com/analytics)
- [Cloudflare Pages Documentation](https://developers.cloudflare.com/pages/)
- [Cloudflare Workers Documentation](https://developers.cloudflare.com/workers/)
- [MyBookReview Architecture](./CLAUDE.md#architecture)
