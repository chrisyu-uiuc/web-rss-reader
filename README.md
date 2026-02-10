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

1. Open `index.html` in your web browser
2. Enter an RSS feed URL in the input field
3. Click "Add Feed" to subscribe
4. Click on any article to read more
5. Open settings (⚙️) to configure CORS, dark mode, and auto-refresh

## Sample RSS Feeds to Try

- **Hacker News**: `https://news.ycombinator.com/rss`
- **Reddit** (replace "python" with any subreddit): `https://www.reddit.com/r/python/.rss`
- **NYT Technology**: `https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml`
- **BBC News**: `http://feeds.bbci.co.uk/news/rss.xml`

## CORS Configuration

⚠️ **Browser Security**: Due to CORS restrictions, some RSS feeds may not load directly.

**Options:**
1. **Use CORS Proxy** (default): Routes requests through a proxy service for maximum compatibility
2. **Direct Fetch**: Attempts to fetch feeds directly - may fail for many feeds but works for CORS-enabled sources

To change CORS settings, click the ⚙️ settings button and toggle "Use CORS Proxy".

## File Structure

```
.
├── index.html    # Main HTML structure
├── styles.css    # Styling with dark mode support
├── app.js        # Application logic
└── README.md     # This file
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
