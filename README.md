# RSS Reader MVP

A simple, clean RSS reader built with vanilla HTML, CSS, and JavaScript. No frameworks, no build process - just open and use!

## Features

📡 **Core Functionality**
- Add and manage RSS feeds
- View articles from all feeds in one place
- Filter articles by feed source
- Click articles to read more
- Automatic refresh of all feeds

💾 **Data Persistence**
- Feeds are saved to localStorage
- Articles persist between sessions

🎨 **User Experience**
- Clean, modern interface
- Responsive design (works on mobile)
- Modal view for reading articles
- Keyboard support (ESC to close modal)

## Getting Started

1. Open `index.html` in your web browser
2. Enter an RSS feed URL in the input field
3. Click "Add Feed" to subscribe
4. Click on any article to read more

## Sample RSS Feeds to Try

- **Hacker News**: `https://news.ycombinator.com/rss`
- **Reddit** (replace "python" with any subreddit): `https://www.reddit.com/r/python/.rss`
- **NYT Technology**: `https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml`
- **BBC News**: `http://feeds.bbci.co.uk/news/rss.xml`

## Notes

⚠️ **CORS Limitations**: Due to browser security restrictions, some RSS feeds may not load directly. The app uses a CORS proxy (`allorigins.win`) to bypass this for most feeds. If a feed fails to load, it may not be accessible through the proxy.

## File Structure

```
.
├── index.html    # Main HTML structure
├── styles.css    # Styling
├── app.js        # Application logic
└── README.md     # This file
```

## Browser Compatibility

Works in all modern browsers:
- Chrome/Edge
- Firefox
- Safari
- Mobile browsers

## Future Enhancements

Potential features to add:
- Mark articles as read/unread
- Bookmark favorite articles
- Search functionality
- Import/export feed list (OPML)
- Dark mode
- Feed categories/folders
- Auto-refresh on interval
