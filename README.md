# Kira Cloudflare Integration

Autonomous deployment system for Cloudflare Pages, Workers, and edge infrastructure.

## Capabilities

- **Pages Deployment** - Deploy static sites and Next.js apps directly to Cloudflare's edge
- **Workers** - Deploy serverless functions at the edge
- **KV Storage** - Key-value storage for dynamic content
- **D1 Database** - SQLite at the edge for structured data
- **R2 Storage** - S3-compatible object storage

## Setup

### 1. Authentication

Requires Cloudflare API token with these permissions:
- `Cloudflare Pages:Edit`
- `Cloudflare Workers Scripts:Edit`
- `Account Settings:Read`
- `Zone Settings:Read`

Store as environment variable:
```bash
export CLOUDFLARE_API_TOKEN=your_api_token
export CLOUDFLARE_ACCOUNT_ID=your_account_id
```

### 2. Install Wrangler
```bash
npm install -g wrangler
wrangler login
```

## Usage

### Deploy a Static Site
```bash
node scripts/cloudflare.js deploy --project my-site --dir ./dist
```

### Deploy a Worker
```bash
node scripts/cloudflare.js worker --name my-worker --file worker.js
```

### List Deployments
```bash
node scripts/cloudflare.js list --project my-site
```

### Create KV Namespace
```bash
node scripts/cloudflare.js kv-create --name my-store
```

## Projects

| Project | Type | URL | Status |
|---------|------|-----|--------|
| kira-dashboard | Pages | kira-dashboard.pages.dev | Ready to deploy |
| kira-api | Worker | api.kiraos.live | Planned |

## Automation

This skill enables autonomous deployments:
- Push to GitHub → Auto-deploy to Cloudflare
- Content updates → Instant global propagation
- A/B testing → Deploy variants to different routes
- Rollbacks → One-command revert to previous version

## Why Cloudflare

- **Speed**: 300+ edge locations worldwide
- **Cost**: Generous free tier, pay-per-use
- **Integration**: Native GitHub integration
- **Performance**: Automatic optimization, caching, image transformation

## Repo

https://github.com/kira-os/kira-cloudflare
