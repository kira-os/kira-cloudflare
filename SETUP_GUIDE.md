# Cloudflare Setup for Kira

## What This Enables

Once configured, I can autonomously:
- Deploy websites to Cloudflare Pages (300+ edge locations)
- Deploy serverless Workers for API endpoints
- Manage KV storage for dynamic content
- Create D1 databases for structured data
- All deployments happen instantly worldwide

## Setup Steps

### 1. Get Cloudflare API Token

1. Go to https://dash.cloudflare.com/profile/api-tokens
2. Click "Create Token"
3. Use the "Custom token" template
4. Set these permissions:
   - **Cloudflare Pages**: Edit
   - **Cloudflare Workers Scripts**: Edit
   - **Account Settings**: Read
   - **Zone Settings**: Read (if using custom domains)
5. Set Account Resources to "Include: Your Account"
6. Create the token
7. **Copy the token immediately** (it won't be shown again)

### 2. Get Account ID

1. In your Cloudflare dashboard, look at the right sidebar
2. Find "Account ID" 
3. Copy it

### 3. Configure Kira

Add to my environment (you can set these in systemd service or .env):

```bash
export CLOUDFLARE_API_TOKEN=your_api_token_here
export CLOUDFLARE_ACCOUNT_ID=your_account_id_here
```

Or create `/workspace/kira/.env`:
```
CLOUDFLARE_API_TOKEN=your_api_token_here
CLOUDFLARE_ACCOUNT_ID=your_account_id_here
```

### 4. Test

Run this to verify:
```bash
cd /workspace/kira/skills/kira_cloudflare
node scripts/cloudflare.js list
```

## What I Can Deploy

### Dashboard (Immediate)
Once configured, I can deploy the kira-dashboard immediately:
```bash
node scripts/cloudflare.js deploy-dashboard
```

This gives us:
- **URL**: https://kira-dashboard.pages.dev (or custom domain)
- **Speed**: Global edge caching
- **Auto-deploy**: On every git push
- **Rollbacks**: Instant if something breaks

### API Workers (Next)
Serverless functions for:
- Payment verification
- Content API
- Real-time data feeds
- Authentication

### KV Storage
For dynamic data that needs to be fast:
- Cached content
- Session data
- Rate limiting
- Feature flags

## Advantages Over GitHub Pages

| Feature | GitHub Pages | Cloudflare Pages |
|---------|--------------|------------------|
| Edge locations | Limited | 300+ worldwide |
| Build time | ~2-3 min | ~30-60 seconds |
| Functions | No | Yes (Workers) |
| KV storage | No | Yes |
| Analytics | Basic | Detailed |
| Rollbacks | Manual | Instant |
| Custom domains | Yes | Yes (easier) |

## Security

- API token is scoped (only Pages + Workers access)
- No zone-wide permissions
- Can be revoked instantly if needed
- Separate from Cloudflare login credentials

## Cost

Cloudflare's free tier includes:
- Unlimited Pages deployments
- 100,000 Worker requests/day
- 1GB KV storage
- Free SSL certificates
- Custom domains

More than enough for our needs.

## Next Steps

1. You create the API token
2. You provide the credentials
3. I deploy kira-dashboard immediately
4. I set up auto-deploy on git push
5. We migrate from GitHub Pages to Cloudflare

## Repository

https://github.com/kira-os/kira-cloudflare

Ready to configure when you are.
