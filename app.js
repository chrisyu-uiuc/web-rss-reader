class RSSReader {
    constructor() {
        this.feeds = JSON.parse(localStorage.getItem('rss_feeds')) || [];
        this.articles = [];
        this.currentFilter = 'all';
        this.corsProxy = 'https://api.allorigins.win/raw?url=';
        this.init();
    }

    init() {
        this.cacheElements();
        this.attachEventListeners();
        this.renderFeedsList();
        
        // Load sample data if no feeds exist
        if (this.feeds.length === 0) {
            this.loadSampleData();
        } else {
            this.refreshAllFeeds();
        }
    }

    cacheElements() {
        this.feedInput = document.getElementById('feedInput');
        this.addFeedBtn = document.getElementById('addFeedBtn');
        this.feedsList = document.getElementById('feedsList');
        this.articlesList = document.getElementById('articlesList');
        this.currentFeedTitle = document.getElementById('currentFeedTitle');
        this.itemCount = document.getElementById('itemCount');
        this.allCount = document.getElementById('allCount');
        this.refreshBtn = document.getElementById('refreshBtn');
        this.modal = document.getElementById('articleModal');
        this.modalTitle = document.getElementById('modalTitle');
        this.modalBody = document.getElementById('modalBody');
        this.modalSource = document.getElementById('modalSource');
        this.modalDate = document.getElementById('modalDate');
        this.modalLink = document.getElementById('modalLink');
        this.modalClose = document.querySelector('.modal-close');
    }

    attachEventListeners() {
        this.addFeedBtn.addEventListener('click', () => this.addFeed());
        this.feedInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addFeed();
        });
        this.refreshBtn.addEventListener('click', () => this.refreshAllFeeds());
        this.modalClose.addEventListener('click', () => this.closeModal());
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) this.closeModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeModal();
        });
    }

    loadSampleData() {
        // Sample articles for demo purposes
        this.articles = [
            {
                id: 'sample1',
                title: 'Welcome to Your RSS Reader!',
                description: 'This is a simple RSS reader built with vanilla JavaScript. Add your favorite RSS feeds above to start reading. Due to browser security (CORS), some feeds may require a proxy service.',
                link: '#',
                pubDate: new Date().toISOString(),
                source: 'Getting Started',
                sourceUrl: '#'
            },
            {
                id: 'sample2',
                title: 'How to Use This App',
                description: '1. Enter an RSS feed URL in the input field above\n2. Click "Add Feed" to subscribe\n3. Click on any article to read more\n4. Use the sidebar to filter by feed\n5. Your feeds are saved automatically',
                link: '#',
                pubDate: new Date(Date.now() - 3600000).toISOString(),
                source: 'Getting Started',
                sourceUrl: '#'
            },
            {
                id: 'sample3',
                title: 'Popular RSS Feeds to Try',
                description: '• Hacker News: https://news.ycombinator.com/rss\n• Reddit (replace \"python\" with any subreddit): https://www.reddit.com/r/python/.rss\n• NYT Technology: https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml\n• BBC News: http://feeds.bbci.co.uk/news/rss.xml',
                link: '#',
                pubDate: new Date(Date.now() - 7200000).toISOString(),
                source: 'Getting Started',
                sourceUrl: '#'
            }
        ];
        this.renderArticles();
        this.updateCounts();
    }

    async addFeed() {
        const url = this.feedInput.value.trim();
        if (!url) return;

        // Check if already exists
        if (this.feeds.some(f => f.url === url)) {
            alert('This feed is already added!');
            return;
        }

        this.addFeedBtn.disabled = true;
        this.addFeedBtn.innerHTML = '<span>⏳</span> Loading...';

        try {
            const feed = await this.fetchFeed(url);
            this.feeds.push(feed);
            this.saveFeeds();
            this.renderFeedsList();
            this.articles = [...feed.items, ...this.articles];
            this.renderArticles();
            this.updateCounts();
            this.feedInput.value = '';
        } catch (error) {
            alert('Failed to fetch feed. Please check the URL and try again.\nNote: Some feeds require CORS proxy.');
            console.error('Feed fetch error:', error);
        } finally {
            this.addFeedBtn.disabled = false;
            this.addFeedBtn.innerHTML = '<span>➕</span> Add Feed';
        }
    }

    async fetchFeed(url) {
        const fetchUrl = this.corsProxy + encodeURIComponent(url);
        const response = await fetch(fetchUrl);
        
        if (!response.ok) {
            throw new Error('Failed to fetch');
        }

        const text = await response.text();
        const parser = new DOMParser();
        const xml = parser.parseFromString(text, 'text/xml');

        // Check for parsing errors
        const parseError = xml.querySelector('parsererror');
        if (parseError) {
            throw new Error('XML parsing error');
        }

        const channel = xml.querySelector('channel');
        const feedTitle = channel?.querySelector('title')?.textContent || 'Unknown Feed';
        const items = xml.querySelectorAll('item');

        const articles = Array.from(items).slice(0, 20).map((item, index) => {
            const description = item.querySelector('description')?.textContent || 
                               item.querySelector('content\\:encoded')?.textContent || 
                               'No description available';
            
            return {
                id: url + '-' + index,
                title: item.querySelector('title')?.textContent || 'Untitled',
                description: this.stripHtml(description).substring(0, 500) + '...',
                link: item.querySelector('link')?.textContent || '#',
                pubDate: new Date(item.querySelector('pubDate')?.textContent || Date.now()).toISOString(),
                source: feedTitle,
                sourceUrl: url
            };
        });

        return {
            url: url,
            title: feedTitle,
            items: articles
        };
    }

    stripHtml(html) {
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || '';
    }

    removeFeed(url) {
        this.feeds = this.feeds.filter(f => f.url !== url);
        this.saveFeeds();
        this.renderFeedsList();
        this.articles = this.articles.filter(a => a.sourceUrl !== url);
        this.renderArticles();
        this.updateCounts();
    }

    saveFeeds() {
        localStorage.setItem('rss_feeds', JSON.stringify(this.feeds));
    }

    async refreshAllFeeds() {
        if (this.feeds.length === 0) return;

        this.refreshBtn.disabled = true;
        this.refreshBtn.innerHTML = '<span>⏳</span> Refreshing...';
        this.articles = [];

        for (const feed of this.feeds) {
            try {
                const updated = await this.fetchFeed(feed.url);
                feed.title = updated.title;
                feed.items = updated.items;
                this.articles = [...updated.items, ...this.articles];
            } catch (error) {
                console.error('Failed to refresh feed:', feed.url, error);
            }
        }

        this.articles.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
        this.renderArticles();
        this.updateCounts();
        this.saveFeeds();

        this.refreshBtn.disabled = false;
        this.refreshBtn.innerHTML = '<span>🔄</span> Refresh All';
    }

    renderFeedsList() {
        const html = `
            <li class="feed-item ${this.currentFilter === 'all' ? 'active' : ''}" data-feed="all">
                <span class="feed-icon">📑</span>
                <span class="feed-name">All Items</span>
                <span class="feed-count" id="allCount">${this.articles.length}</span>
            </li>
            ${this.feeds.map(feed => `
                <li class="feed-item ${this.currentFilter === feed.url ? 'active' : ''}" data-feed="${feed.url}">
                    <span class="feed-icon">📰</span>
                    <span class="feed-name">${this.escapeHtml(feed.title)}</span>
                    <button class="remove-feed" data-url="${feed.url}" title="Remove feed">×</button>
                </li>
            `).join('')}
        `;
        this.feedsList.innerHTML = html;

        // Attach click handlers
        this.feedsList.querySelectorAll('.feed-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.classList.contains('remove-feed')) {
                    e.stopPropagation();
                    if (confirm('Remove this feed?')) {
                        this.removeFeed(e.target.dataset.url);
                    }
                    return;
                }
                this.currentFilter = item.dataset.feed;
                this.renderFeedsList();
                this.renderArticles();
            });
        });
    }

    renderArticles() {
        let articles = this.articles;
        
        if (this.currentFilter !== 'all') {
            articles = articles.filter(a => a.sourceUrl === this.currentFilter);
        }

        if (articles.length === 0) {
            this.articlesList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📭</div>
                    <p>No articles found.</p>
                </div>
            `;
            return;
        }

        this.articlesList.innerHTML = articles.map(article => `
            <article class="article-card" data-id="${article.id}">
                <h3 class="article-title">${this.escapeHtml(article.title)}</h3>
                <p class="article-description">${this.escapeHtml(article.description)}</p>
                <div class="article-meta">
                    <span class="article-source">📰 ${this.escapeHtml(article.source)}</span>
                    <span class="article-date">🕐 ${this.formatDate(article.pubDate)}</span>
                </div>
            </article>
        `).join('');

        // Attach click handlers
        this.articlesList.querySelectorAll('.article-card').forEach(card => {
            card.addEventListener('click', () => {
                const article = this.articles.find(a => a.id === card.dataset.id);
                if (article) this.openModal(article);
            });
        });

        // Update header
        if (this.currentFilter === 'all') {
            this.currentFeedTitle.textContent = 'All Items';
        } else {
            const feed = this.feeds.find(f => f.url === this.currentFilter);
            this.currentFeedTitle.textContent = feed ? feed.title : 'Feed';
        }
        this.itemCount.textContent = `${articles.length} item${articles.length !== 1 ? 's' : ''}`;
    }

    openModal(article) {
        this.modalTitle.textContent = article.title;
        this.modalBody.innerHTML = `<p>${this.escapeHtml(article.description)}</p>`;
        this.modalSource.textContent = `📰 ${article.source}`;
        this.modalDate.textContent = `🕐 ${this.formatDate(article.pubDate)}`;
        this.modalLink.href = article.link;
        this.modal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    closeModal() {
        this.modal.classList.remove('open');
        document.body.style.overflow = '';
    }

    updateCounts() {
        if (this.allCount) {
            this.allCount.textContent = this.articles.length;
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} min ago`;
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
        
        return date.toLocaleDateString();
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    new RSSReader();
});
