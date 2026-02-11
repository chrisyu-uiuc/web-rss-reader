# CORS Issue Fix

## Problem

When running the RSS Reader with `npx http-server` (without flags), the browser blocks requests to external RSS feed URLs due to CORS (Cross-Origin Resource Sharing) restrictions. This prevents the app from loading feeds.

## Root Cause

The browser's Same-Origin Policy prevents web pages from making requests to a different domain than the one serving the page. When you run `npx http-server`, it serves your app from `http://localhost:8080`, but RSS feeds are on external domains (e.g., `news.ycombinator.com`). Without proper CORS headers, these requests fail.

## Solutions

### ✅ Solution 1: Enable CORS in http-server (Recommended)

Run http-server with the `--cors` flag to add CORS headers to responses:

```bash
# Quick start script (easiest)
./start.sh

# Or with npm
npm start

# Or manually with npx
npx http-server --cors

# Or with custom port
npx http-server --cors -p 8080
```

**How it works:** The `--cors` flag makes http-server add `Access-Control-Allow-Origin: *` headers, allowing the browser to make cross-origin requests.

### ✅ Solution 2: Use CORS Proxy (Fallback)

The app includes a built-in CORS proxy option (enabled by default):

1. Open Settings (⚙️ button)
2. Toggle "Use CORS Proxy" ON
3. The proxy URL is pre-configured: `https://api.allorigins.win/raw?url=`

**How it works:** Requests go through a proxy service that adds CORS headers before returning the feed content.

**Limitations:**
- Depends on a third-party service
- May be slower than direct fetching
- Could have rate limits

### ❌ Why Direct Fetching Without CORS Won't Work

If you run `npx http-server` (without `--cors`) and disable the CORS proxy in settings, feeds will fail to load because:

1. Your browser makes a request from `http://localhost:8080` to an external feed
2. The external server doesn't send CORS headers allowing localhost
3. The browser blocks the response for security

## Recommended Setup

**For Development:**
```bash
npm start
# or
./start.sh
```

This enables CORS headers, allowing direct RSS feed fetching without a proxy.

**For Production:**
Deploy to a web server with proper CORS configuration, or keep the CORS proxy enabled in the app settings.

## Testing the Fix

1. Start the server with CORS enabled:
   ```bash
   npm start
   ```

2. Open http://localhost:8080 in your browser

3. Add a test feed (e.g., `https://news.ycombinator.com/rss`)

4. The feed should load successfully!

5. Optional: Open Settings and toggle "Use CORS Proxy" OFF to verify direct fetching works

## Additional Notes

- The `-c-1` flag in the npm scripts disables caching, useful during development
- The app automatically falls back to the CORS proxy if direct fetching fails
- Check the browser console (F12) for CORS error messages if issues persist
