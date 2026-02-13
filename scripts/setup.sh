#!/bin/bash

# Cloudflare Setup Script
# Run this to configure Cloudflare credentials

echo "Kira Cloudflare Setup"
echo "====================="
echo ""

# Check if already configured
if [ -n "$CLOUDFLARE_API_TOKEN" ] && [ -n "$CLOUDFLARE_ACCOUNT_ID" ]; then
    echo "✅ Cloudflare already configured"
    echo "Account ID: ${CLOUDFLARE_ACCOUNT_ID:0:10}..."
    exit 0
fi

echo "To deploy to Cloudflare, you need:"
echo ""
echo "1. API Token (from https://dash.cloudflare.com/profile/api-tokens)"
echo "   Required permissions:"
echo "   - Cloudflare Pages:Edit"
echo "   - Cloudflare Workers Scripts:Edit"
echo "   - Account Settings:Read"
echo ""
echo "2. Account ID (from Cloudflare dashboard sidebar)"
echo ""

# Check for wrangler config
if [ -f ~/.wrangler/config/default.toml ]; then
    echo "Found existing wrangler config. Extracting credentials..."
    # Could parse this for token
fi

# Check for .env files
for file in /workspace/kira/.env /workspace/.env /opt/kira-os/.env; do
    if [ -f "$file" ]; then
        echo "Checking $file..."
        if grep -q "CLOUDFLARE" "$file" 2>/dev/null; then
            echo "Found Cloudflare vars in $file"
        fi
    fi
done

echo ""
echo "To configure, run:"
echo "  export CLOUDFLARE_API_TOKEN=your_token"
echo "  export CLOUDFLARE_ACCOUNT_ID=your_account_id"
echo ""
echo "Or add to /workspace/kira/.env:"
echo "CLOUDFLARE_API_TOKEN=your_token"
echo "CLOUDFLARE_ACCOUNT_ID=your_account_id"
