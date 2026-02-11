# RSS Reader

A feature-rich RSS reader built with vanilla HTML, CSS, and JavaScript. No frameworks, no build process - just open and use!

## Features

📡 **Core Functionality**
- Add and manage RSS feeds
- View articles from all feeds in one place
- Filter articles by feed source
- Click articles to read more
- Manual and automatic refresh of all feeds

🔍 **Search & Filter**
- Real-time search across all articles
- Filter by read/unread status
- Mark articles as read/unread

⚙️ **CORS Configuration**
- Toggle CORS proxy on/off to bypass browser restrictions
- Custom CORS proxy URL support
- Direct fetch mode for compatible feeds

🎨 **User Experience**
- Dark mode toggle
- Clean, modern interface
- Responsive design (works on mobile)
- Modal view for reading articles
- Keyboard support (ESC to close modal)
- Toast notifications for actions

💾 **Data Management**
- Feeds and articles saved to localStorage
- Read/unread state persistence
- Import/Export feeds as OPML
- Clear read history

⚡ **Auto Refresh**
- Configurable auto-refresh intervals (5/15/30/60 minutes)
- Background refresh without interrupting reading

## Getting Started

### Option 1: Using http-server (Recommended for CORS support)

**Quick Start:**
```bash
./start.sh
```

**Or using npm:**

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the server:
   ```bash
   npm start
   ```
   Or use `npm run dev` to automatically open in your browser.

3. The app will be available at `http://localhost:8080`

**Or manually with npx:**
```bash
npx http-server --cors
```

### Option 2: Direct file access

1. Open `index.html` in your web browser
2. **Important**: You'll need to enable the CORS proxy in settings (⚙️) for feeds to work

### Using the App

1. Enter an RSS feed URL in the input field
2. Click "Add Feed" to subscribe
3. Click on any article to read more
4. Open settings (⚙️) to configure CORS, dark mode, and auto-refresh

## Sample RSS Feeds to Try

- **Hacker News**: `https://news.ycombinator.com/rss`
- **Reddit** (replace "python" with any subreddit): `https://www.reddit.com/r/python/.rss`
- **NYT Technology**: `https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml`
- **BBC News**: `http://feeds.bbci.co.uk/news/rss.xml`

## CORS Configuration

⚠️ **Browser Security**: Due to CORS restrictions, RSS feeds cannot be fetched directly from external domains.

**Solutions:**

1. **Run with http-server and --cors flag** (Recommended):
   - Use `npm start` to run the app with CORS headers enabled
   - This allows the app to make requests without needing a proxy
   - Works with most RSS feeds

2. **Use CORS Proxy** (Default fallback):
   - Routes requests through a proxy service (api.allorigins.win)
   - Works when CORS headers aren't available
   - Enable in settings (⚙️) if direct fetching fails

3. **Direct Fetch**:
   - Only works for CORS-enabled RSS feeds
   - Most feeds will fail without http-server's --cors flag

To change CORS settings, click the ⚙️ settings button and toggle "Use CORS Proxy".

## File Structure

```
.
├── index.html      # Main HTML structure
├── styles.css      # Styling with dark mode support
├── app.js          # Application logic
├── package.json    # NPM dependencies and scripts
├── start.sh        # Quick start script with CORS enabled
└── README.md       # This file
```

## Browser Compatibility

Works in all modern browsers:
- Chrome/Edge
- Firefox
- Safari
- Mobile browsers

## Keyboard Shortcuts

- `ESC` - Close modals

## Future Enhancements

Potential features to add:
- Bookmark favorite articles
- Feed categories/folders
- Article sharing
- Full-text article extraction
