class RSSReader {
    constructor() {
        this.feeds = JSON.parse(localStorage.getItem('rss_feeds')) || [];
        this.articles = [];
        this.readArticles = JSON.parse(localStorage.getItem('rss_read_articles')) || [];
        this.currentFilter = 'all';
        this.searchQuery = '';
        this.showUnreadOnly = false;
        this.corsProxy = 'https://api.allorigins.win/raw?url=';
        this.useCorsProxy = true;
        this.darkMode = false;
        this.autoRefresh = false;
        this.refreshInterval = 15;
        this.autoRefreshTimer = null;
        this.lastRefreshTime = null;

        this.loadSettings();
        this.init();
    }

    loadSettings() {
        const settings = JSON.parse(localStorage.getItem('rss_settings')) || {};
        this.useCorsProxy = settings.useCorsProxy !== false;
        this.corsProxy = settings.corsProxy || 'https://api.allorigins.win/raw?url=';
        this.darkMode = settings.darkMode || false;
        this.autoRefresh = settings.autoRefresh || false;
        this.refreshInterval = settings.refreshInterval || 15;
        
        if (this.darkMode) {
            document.documentElement.setAttribute('data-theme', 'dark');
        }
    }

    saveSettings() {
        const settings = {
            useCorsProxy: this.useCorsProxy,
            corsProxy: this.corsProxy,
            darkMode: this.darkMode,
            autoRefresh: this.autoRefresh,
            refreshInterval: this.refreshInterval
        };
        localStorage.setItem('rss_settings', JSON.stringify(settings));
    }

    init() {
        this.cacheElements();
        this.attachEventListeners();
        this.renderFeedsList();
        this.setupAutoRefresh();
        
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
        this.lastRefreshEl = document.getElementById('lastRefresh');
        this.searchInput = document.getElementById('searchInput');
        this.showAllBtn = document.getElementById('showAllBtn');
        this.showUnreadBtn = document.getElementById('showUnreadBtn');
        
        // Modal elements
        this.modal = document.getElementById('articleModal');
        this.modalTitle = document.getElementById('modalTitle');
        this.modalBody = document.getElementById('modalBody');
        this.modalSource = document.getElementById('modalSource');
        this.modalDate = document.getElementById('modalDate');
        this.modalLink = document.getElementById('modalLink');
        this.modalClose = this.modal.querySelector('.modal-close');
        this.markReadBtn = document.getElementById('markReadBtn');
        
        // Settings elements
        this.settingsBtn = document.getElementById('settingsBtn');
        this.settingsModal = document.getElementById('settingsModal');
        this.darkModeToggle = document.getElementById('darkModeToggle');
        this.corsProxyToggle = document.getElementById('corsProxyToggle');
        this.corsProxyUrl = document.getElementById('corsProxyUrl');
        this.corsProxyContainer = document.getElementById('corsProxyContainer');
        this.autoRefreshToggle = document.getElementById('autoRefreshToggle');
        this.refreshIntervalSelect = document.getElementById('refreshInterval');
        this.refreshIntervalContainer = document.getElementById('refreshIntervalContainer');
        this.exportBtn = document.getElementById('exportBtn');
        this.importBtn = document.getElementById('importBtn');
        this.importFile = document.getElementById('importFile');
        this.clearReadBtn = document.getElementById('clearReadBtn');
        
        // Initialize settings values
        this.darkModeToggle.checked = this.darkMode;
        this.corsProxyToggle.checked = this.useCorsProxy;
        this.corsProxyUrl.value = this.corsProxy;
        this.corsProxyContainer.classList.toggle('hidden', !this.useCorsProxy);
        this.autoRefreshToggle.checked = this.autoRefresh;
        this.refreshIntervalSelect.value = this.refreshInterval;
        this.refreshIntervalContainer.classList.toggle('hidden', !this.autoRefresh);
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
        this.markReadBtn.addEventListener('click', () => this.markCurrentArticleRead());
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeAllModals();
        });
        
        // Search
        this.searchInput.addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase();
            this.renderArticles();
        });
        
        // Filter buttons
        this.showAllBtn.addEventListener('click', () => {
            this.showUnreadOnly = false;
            this.showAllBtn.classList.add('active');
            this.showUnreadBtn.classList.remove('active');
            this.renderArticles();
        });
        
        this.showUnreadBtn.addEventListener('click', () => {
            this.showUnreadOnly = true;
            this.showUnreadBtn.classList.add('active');
            this.showAllBtn.classList.remove('active');
            this.renderArticles();
        });
        
        // Settings
        this.settingsBtn.addEventListener('click', () => this.openSettingsModal());
        this.settingsModal.querySelector('.modal-close').addEventListener('click', () => this.closeSettingsModal());
        this.settingsModal.addEventListener('click', (e) => {
            if (e.target === this.settingsModal) this.closeSettingsModal();
        });
        
        this.darkModeToggle.addEventListener('change', (e) => {
            this.darkMode = e.target.checked;
            document.documentElement.setAttribute('data-theme', this.darkMode ? 'dark' : 'light');
            this.saveSettings();
        });
        
        this.corsProxyToggle.addEventListener('change', (e) => {
            this.useCorsProxy = e.target.checked;
            this.corsProxyContainer.classList.toggle('hidden', !this.useCorsProxy);
            this.saveSettings();
        });
        
        this.corsProxyUrl.addEventListener('change', (e) => {
            this.corsProxy = e.target.value;
            this.saveSettings();
        });
        
        this.autoRefreshToggle.addEventListener('change', (e) => {
            this.autoRefresh = e.target.checked;
            this.refreshIntervalContainer.classList.toggle('hidden', !this.autoRefresh);
            this.setupAutoRefresh();
            this.saveSettings();
        });
        
        this.refreshIntervalSelect.addEventListener('change', (e) => {
            this.refreshInterval = parseInt(e.target.value);
            this.setupAutoRefresh();
            this.saveSettings();
        });
        
        this.exportBtn.addEventListener('click', () => this.exportFeeds());
        this.importBtn.addEventListener('click', () => this.importFile.click());
        this.importFile.addEventListener('change', (e) => this.importFeeds(e));
        this.clearReadBtn.addEventListener('click', () => this.clearReadHistory());
    }

    setupAutoRefresh() {
        if (this.autoRefreshTimer) {
            clearInterval(this.autoRefreshTimer);
            this.autoRefreshTimer = null;
        }
        
        if (this.autoRefresh && this.feeds.length > 0) {
            const intervalMs = this.refreshInterval * 60 * 1000;
            this.autoRefreshTimer = setInterval(() => {
                this.refreshAllFeeds(true);
            }, intervalMs);
        }
    }

    loadSampleData() {
        this.articles = [
            {
                id: 'sample1',
                title: 'Welcome to Your RSS Reader!',
                description: 'This is a simple RSS reader built with vanilla JavaScript. Add your favorite RSS feeds above to start reading. Use the settings to configure CORS proxy, dark mode, and auto-refresh.',
                link: '#',
                pubDate: new Date().toISOString(),
                source: 'Getting Started',
                sourceUrl: '#',
                read: false
            },
            {
                id: 'sample2',
                title: 'How to Use This App',
                description: '1. Enter an RSS feed URL in the input field above\n2. Click "Add Feed" to subscribe\n3. Click on any article to read more\n4. Use the sidebar to filter by feed\n5. Search articles using the search box\n6. Toggle CORS proxy in settings if feeds fail to load',
                link: '#',
                pubDate: new Date(Date.now() - 3600000).toISOString(),
                source: 'Getting Started',
                sourceUrl: '#',
                read: false
            },
            {
                id: 'sample3',
                title: 'Popular RSS Feeds to Try',
                description: '• Hacker News: https://news.ycombinator.com/rss\n• Reddit (replace "python" with any subreddit): https://www.reddit.com/r/python/.rss\n• NYT Technology: https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml\n• BBC News: http://feeds.bbci.co.uk/news/rss.xml',
                link: '#',
                pubDate: new Date(Date.now() - 7200000).toISOString(),
                source: 'Getting Started',
                sourceUrl: '#',
                read: false
            }
        ];
        this.renderArticles();
        this.updateCounts();
    }

    async addFeed() {
        const url = this.feedInput.value.trim();
        if (!url) return;

        if (this.feeds.some(f => f.url === url)) {
            this.showToast('This feed is already added!', 'error');
            return;
        }

        this.addFeedBtn.disabled = true;
        this.addFeedBtn.innerHTML = '<span class="spinner"></span> Loading...';

        try {
            const feed = await this.fetchFeed(url);
            this.feeds.push(feed);
            this.saveFeeds();
            this.renderFeedsList();
            this.articles = [...feed.items, ...this.articles];
            this.renderArticles();
            this.updateCounts();
            this.feedInput.value = '';
            this.showToast(`Added feed: ${feed.title}`, 'success');
            this.setupAutoRefresh();
        } catch (error) {
            this.showToast(
                `Failed to fetch feed: ${error.message}. Try toggling CORS proxy in settings.`,
                'error'
            );
            console.error('Feed fetch error:', error);
        } finally {
            this.addFeedBtn.disabled = false;
            this.addFeedBtn.innerHTML = '<span>➕</span> Add Feed';
        }
    }

    async fetchFeed(url) {
        let fetchUrl;
        
        if (this.useCorsProxy) {
            fetchUrl = this.corsProxy + encodeURIComponent(url);
        } else {
            fetchUrl = url;
        }
        
        const response = await fetch(fetchUrl);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const text = await response.text();
        const parser = new DOMParser();
        const xml = parser.parseFromString(text, 'text/xml');

        const parseError = xml.querySelector('parsererror');
        if (parseError) {
            throw new Error('XML parsing error');
        }

        // Try RSS format
        let channel = xml.querySelector('channel');
        let items = xml.querySelectorAll('item');
        let feedTitle = channel?.querySelector('title')?.textContent;
        
        // Try Atom format if RSS not found
        if (!channel || items.length === 0) {
            const feed = xml.querySelector('feed');
            if (feed) {
                feedTitle = feed.querySelector('title')?.textContent;
                const entries = feed.querySelectorAll('entry');
                items = Array.from(entries).map(entry => {
                    const link = entry.querySelector('link');
                    const linkUrl = link?.getAttribute('href') || link?.textContent;
                    return {
                        querySelector: (sel) => {
                            if (sel === 'title') return entry.querySelector('title');
                            if (sel === 'link') return { textContent: linkUrl };
                            if (sel === 'pubDate') return entry.querySelector('published') || entry.querySelector('updated');
                            if (sel === 'description') return entry.querySelector('summary') || entry.querySelector('content');
                            return null;
                        }
                    };
                });
            }
        }

        if (!feedTitle) {
            feedTitle = 'Unknown Feed';
        }

        const articles = Array.from(items).slice(0, 20).map((item, index) => {
            let description = item.querySelector('description')?.textContent || 
                             item.querySelector('content\:encoded')?.textContent || 
                             item.querySelector('summary')?.textContent ||
                             item.querySelector('content')?.textContent ||
                             'No description available';
            
            const title = item.querySelector('title')?.textContent || 'Untitled';
            const link = item.querySelector('link')?.textContent || '#';
            const pubDateText = item.querySelector('pubDate')?.textContent || 
                               item.querySelector('published')?.textContent ||
                               item.querySelector('updated')?.textContent;
            
            return {
                id: url + '-' + index + '-' + Date.now(),
                title: title,
                description: this.stripHtml(description).substring(0, 500) + '...',
                link: link,
                pubDate: new Date(pubDateText || Date.now()).toISOString(),
                source: feedTitle,
                sourceUrl: url,
                read: this.readArticles.includes(url + '-' + title)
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
        this.showToast('Feed removed', 'success');
    }

    saveFeeds() {
        localStorage.setItem('rss_feeds', JSON.stringify(this.feeds));
    }

    async refreshAllFeeds(silent = false) {
        if (this.feeds.length === 0) return;

        if (!silent) {
            this.refreshBtn.disabled = true;
            this.refreshBtn.innerHTML = '<span class="spinner"></span> Refreshing...';
        }
        
        this.articles = [];
        let successCount = 0;
        let failCount = 0;

        for (const feed of this.feeds) {
            try {
                const updated = await this.fetchFeed(feed.url);
                feed.title = updated.title;
                feed.items = updated.items;
                this.articles = [...updated.items, ...this.articles];
                successCount++;
            } catch (error) {
                console.error('Failed to refresh feed:', feed.url, error);
                failCount++;
            }
        }

        this.articles.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
        this.renderArticles();
        this.updateCounts();
        this.saveFeeds();
        
        this.lastRefreshTime = new Date();
        this.updateLastRefreshDisplay();

        if (!silent) {
            this.refreshBtn.disabled = false;
            this.refreshBtn.innerHTML = '<span>🔄</span> Refresh All';
            
            if (failCount > 0) {
                this.showToast(`Refreshed ${successCount} feeds, ${failCount} failed`, 'error');
            } else {
                this.showToast(`All ${successCount} feeds refreshed`, 'success');
            }
        }
    }

    updateLastRefreshDisplay() {
        if (this.lastRefreshEl && this.lastRefreshTime) {
            this.lastRefreshEl.textContent = `Last refresh: ${this.formatDate(this.lastRefreshTime.toISOString())}`;
        }
    }

    renderFeedsList() {
        const unreadCount = this.articles.filter(a => !a.read && !this.readArticles.includes(a.id)).length;
        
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
        
        if (this.searchQuery) {
            articles = articles.filter(a => 
                a.title.toLowerCase().includes(this.searchQuery) ||
                a.description.toLowerCase().includes(this.searchQuery) ||
                a.source.toLowerCase().includes(this.searchQuery)
            );
        }
        
        if (this.showUnreadOnly) {
            articles = articles.filter(a => !a.read && !this.readArticles.includes(a.id));
        }

        if (articles.length === 0) {
            this.articlesList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📭</div>
                    <p>${this.searchQuery ? 'No articles match your search.' : 'No articles found.'}</p>
                    ${this.showUnreadOnly ? '<p class="hint">All articles have been read!</p>' : ''}
                </div>
            `;
            this.itemCount.textContent = '0 items';
            return;
        }

        this.articlesList.innerHTML = articles.map(article => {
            const isRead = article.read || this.readArticles.includes(article.id);
            return `
                <article class="article-card ${isRead ? 'read' : ''}" data-id="${article.id}">
                    ${!isRead ? '<div class="article-unread-indicator"></div>' : ''}
                    <h3 class="article-title">${this.escapeHtml(article.title)}</h3>
                    <p class="article-description">${this.escapeHtml(article.description)}</p>
                    <div class="article-meta">
                        <span class="article-source">📰 ${this.escapeHtml(article.source)}</span>
                        <span class="article-date">🕐 ${this.formatDate(article.pubDate)}</span>
                    </div>
                </article>
            `;
        }).join('');

        this.articlesList.querySelectorAll('.article-card').forEach(card => {
            card.addEventListener('click', () => {
                const article = this.articles.find(a => a.id === card.dataset.id);
                if (article) this.openModal(article);
            });
        });

        if (this.currentFilter === 'all') {
            this.currentFeedTitle.textContent = 'All Items';
        } else {
            const feed = this.feeds.find(f => f.url === this.currentFilter);
            this.currentFeedTitle.textContent = feed ? feed.title : 'Feed';
        }
        this.itemCount.textContent = `${articles.length} item${articles.length !== 1 ? 's' : ''}`;
    }

    openModal(article) {
        this.currentArticle = article;
        this.modalTitle.textContent = article.title;
        this.modalBody.innerHTML = `<p>${this.escapeHtml(article.description)}</p>`;
        this.modalSource.textContent = `📰 ${article.source}`;
        this.modalDate.textContent = `🕐 ${this.formatDate(article.pubDate)}`;
        this.modalLink.href = article.link;
        
        const isRead = article.read || this.readArticles.includes(article.id);
        this.markReadBtn.textContent = isRead ? 'Mark as Unread' : 'Mark as Read';
        
        this.modal.classList.add('open');
        document.body.style.overflow = 'hidden';
        
        // Mark as read automatically when opened
        if (!isRead) {
            this.markArticleRead(article.id, true);
        }
    }

    closeModal() {
        this.modal.classList.remove('open');
        document.body.style.overflow = '';
        this.currentArticle = null;
    }

    closeAllModals() {
        this.closeModal();
        this.closeSettingsModal();
    }

    markCurrentArticleRead() {
        if (!this.currentArticle) return;
        
        const isRead = this.readArticles.includes(this.currentArticle.id);
        this.markArticleRead(this.currentArticle.id, !isRead);
        this.markReadBtn.textContent = !isRead ? 'Mark as Unread' : 'Mark as Read';
    }

    markArticleRead(articleId, read) {
        const article = this.articles.find(a => a.id === articleId);
        if (article) {
            article.read = read;
        }
        
        if (read) {
            if (!this.readArticles.includes(articleId)) {
                this.readArticles.push(articleId);
            }
        } else {
            this.readArticles = this.readArticles.filter(id => id !== articleId);
        }
        
        localStorage.setItem('rss_read_articles', JSON.stringify(this.readArticles));
        this.renderArticles();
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

    showToast(message, type = 'info') {
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Settings Modal
    openSettingsModal() {
        this.settingsModal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    closeSettingsModal() {
        this.settingsModal.classList.remove('open');
        document.body.style.overflow = '';
    }

    // Export/Import OPML
    exportFeeds() {
        const opml = `<?xml version="1.0" encoding="UTF-8"?>
<opml version="2.0">
    <head>
        <title>RSS Reader Feed Export</title>
        <dateCreated>${new Date().toUTCString()}</dateCreated>
    </head>
    <body>
        ${this.feeds.map(feed => `        <outline type="rss" text="${this.escapeXml(feed.title)}" xmlUrl="${this.escapeXml(feed.url)}" />`).join('\n')}
    </body>
</opml>`;
        
        const blob = new Blob([opml], { type: 'text/xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `rss-feeds-${new Date().toISOString().split('T')[0]}.opml`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast('Feeds exported successfully', 'success');
    }

    async importFeeds(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        try {
            const text = await file.text();
            const parser = new DOMParser();
            const xml = parser.parseFromString(text, 'text/xml');
            
            const outlines = xml.querySelectorAll('outline[type="rss"], outline[xmlUrl]');
            let imported = 0;
            
            for (const outline of outlines) {
                const url = outline.getAttribute('xmlUrl');
                if (url && !this.feeds.some(f => f.url === url)) {
                    try {
                        const feed = await this.fetchFeed(url);
                        this.feeds.push(feed);
                        this.articles = [...feed.items, ...this.articles];
                        imported++;
                    } catch (error) {
                        console.error('Failed to import feed:', url, error);
                    }
                }
            }
            
            this.saveFeeds();
            this.renderFeedsList();
            this.renderArticles();
            this.updateCounts();
            this.setupAutoRefresh();
            
            this.showToast(`Imported ${imported} feeds`, 'success');
        } catch (error) {
            this.showToast('Failed to import feeds: ' + error.message, 'error');
        }
        
        event.target.value = '';
    }

    escapeXml(text) {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }

    clearReadHistory() {
        if (confirm('Clear all read history? This cannot be undone.')) {
            this.readArticles = [];
            this.articles.forEach(a => a.read = false);
            localStorage.setItem('rss_read_articles', JSON.stringify(this.readArticles));
            this.renderArticles();
            this.showToast('Read history cleared', 'success');
        }
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    new RSSReader();
});
