/**
 * User Metrics Tracking System
 * Comprehensive user behavior tracking without consent requirements
 */

(function() {
    'use strict';

    // Configuration
    const CONFIG = {
        sessionTimeout: 30 * 60 * 1000, // 30 minutes
        scrollThreshold: 25, // Percentage increments to track
        timeThreshold: 5000, // Minimum time to count as engagement (5 seconds)
        storageKey: 'ag_user_metrics',
        userIdKey: 'ag_user_id'
    };

    // Global tracking object
    let UserMetrics = {
        userId: null,
        sessionId: null,
        currentPage: null,
        startTime: null,
        lastActivity: null,
        scrollDepth: 0,
        maxScrollDepth: 0,
        timeOnPage: 0,
        isActive: true,
        data: {
            user: {},
            sessions: [],
            pages: [],
            interactions: [],
            downloads: [],
            technical: {}
        }
    };

    /**
     * Initialize the tracking system
     */
    function init() {
        try {
            loadOrCreateUserId();
            createSession();
            collectTechnicalData();
            setupPageTracking();
            setupEventListeners();
            trackPageView();
            
            // Start activity monitoring
            startActivityMonitoring();
            
            console.debug('User Metrics initialized');
        } catch (error) {
            console.error('Failed to initialize User Metrics:', error);
        }
    }

    /**
     * Generate or load existing user ID
     */
    function loadOrCreateUserId() {
        UserMetrics.userId = localStorage.getItem(CONFIG.userIdKey);
        
        if (!UserMetrics.userId) {
            UserMetrics.userId = generateUniqueId();
            localStorage.setItem(CONFIG.userIdKey, UserMetrics.userId);
        }

        // Load existing data
        const stored = localStorage.getItem(CONFIG.storageKey);
        if (stored) {
            try {
                const parsedData = JSON.parse(stored);
                UserMetrics.data = { ...UserMetrics.data, ...parsedData };
            } catch (e) {
                console.warn('Failed to parse stored metrics data');
            }
        }
    }

    /**
     * Create a new session
     */
    function createSession() {
        UserMetrics.sessionId = generateUniqueId();
        UserMetrics.startTime = new Date();
        UserMetrics.lastActivity = new Date();

        const session = {
            id: UserMetrics.sessionId,
            startTime: UserMetrics.startTime.toISOString(),
            userAgent: navigator.userAgent,
            referrer: document.referrer || 'Direct',
            landingPage: window.location.href,
            viewport: {
                width: window.innerWidth,
                height: window.innerHeight
            },
            screen: {
                width: screen.width,
                height: screen.height,
                colorDepth: screen.colorDepth
            }
        };

        UserMetrics.data.sessions.push(session);
    }

    /**
     * Collect technical information about the user's environment
     */
    function collectTechnicalData() {
        UserMetrics.data.technical = {
            browser: getBrowserInfo(),
            device: getDeviceInfo(),
            connection: getConnectionInfo(),
            location: getLocationInfo(),
            preferences: getUserPreferences(),
            capabilities: getCapabilities()
        };
    }

    /**
     * Get browser information
     */
    function getBrowserInfo() {
        const ua = navigator.userAgent;
        return {
            userAgent: ua,
            language: navigator.language,
            languages: navigator.languages,
            platform: navigator.platform,
            cookieEnabled: navigator.cookieEnabled,
            onLine: navigator.onLine,
            vendor: navigator.vendor || 'Unknown',
            doNotTrack: navigator.doNotTrack,
            browserName: getBrowserName(ua),
            browserVersion: getBrowserVersion(ua)
        };
    }

    /**
     * Get device information
     */
    function getDeviceInfo() {
        return {
            isMobile: /Mobile|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
            isTablet: /iPad|Android(?!.*Mobile)/i.test(navigator.userAgent),
            touchSupport: 'ontouchstart' in window,
            deviceMemory: navigator.deviceMemory || 'Unknown',
            hardwareConcurrency: navigator.hardwareConcurrency || 'Unknown',
            maxTouchPoints: navigator.maxTouchPoints || 0
        };
    }

    /**
     * Get connection information
     */
    function getConnectionInfo() {
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (connection) {
            return {
                effectiveType: connection.effectiveType,
                downlink: connection.downlink,
                rtt: connection.rtt,
                saveData: connection.saveData
            };
        }
        return { available: false };
    }

    /**
     * Get location information (timezone only, no GPS)
     */
    function getLocationInfo() {
        return {
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            timezoneOffset: new Date().getTimezoneOffset(),
            locale: Intl.DateTimeFormat().resolvedOptions().locale
        };
    }

    /**
     * Get user preferences
     */
    function getUserPreferences() {
        return {
            reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
            highContrast: window.matchMedia('(prefers-contrast: high)').matches
        };
    }

    /**
     * Get browser capabilities
     */
    function getCapabilities() {
        return {
            localStorage: typeof(Storage) !== 'undefined',
            sessionStorage: typeof(sessionStorage) !== 'undefined',
            webGL: !!window.WebGLRenderingContext,
            canvas: !!document.createElement('canvas').getContext,
            geolocation: !!navigator.geolocation,
            notifications: 'Notification' in window,
            serviceWorker: 'serviceWorker' in navigator,
            webWorker: typeof(Worker) !== 'undefined'
        };
    }

    /**
     * Setup page-specific tracking
     */
    function setupPageTracking() {
        UserMetrics.currentPage = {
            url: window.location.href,
            title: document.title,
            path: window.location.pathname,
            hash: window.location.hash,
            search: window.location.search,
            enterTime: new Date().toISOString(),
            referrer: document.referrer || 'Direct'
        };
    }

    /**
     * Setup event listeners for various interactions
     */
    function setupEventListeners() {
        // Scroll tracking
        let scrollTimeout;
        window.addEventListener('scroll', function() {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(trackScroll, 100);
        });

        // Click tracking
        document.addEventListener('click', trackClick);

        // Form tracking
        document.addEventListener('submit', trackFormSubmission);

        // Download tracking
        document.addEventListener('click', function(e) {
            const link = e.target.closest('a');
            if (link && isDownloadLink(link)) {
                trackDownload(link);
            }
        });

        // Visibility change
        document.addEventListener('visibilitychange', handleVisibilityChange);

        // Before unload
        window.addEventListener('beforeunload', handlePageExit);

        // Copy/paste tracking
        document.addEventListener('copy', () => trackInteraction('copy'));
        document.addEventListener('paste', () => trackInteraction('paste'));

        // Print tracking
        window.addEventListener('beforeprint', () => trackInteraction('print'));

        // Resize tracking
        window.addEventListener('resize', debounce(trackResize, 500));

        // Focus/blur for tab switching
        window.addEventListener('focus', () => updateActivity('focus'));
        window.addEventListener('blur', () => updateActivity('blur'));
    }

    /**
     * Track page view
     */
    function trackPageView() {
        const pageView = {
            ...UserMetrics.currentPage,
            sessionId: UserMetrics.sessionId,
            timestamp: new Date().toISOString(),
            pageLoadTime: performance.timing ? 
                performance.timing.loadEventEnd - performance.timing.navigationStart : null
        };

        UserMetrics.data.pages.push(pageView);
        saveData();
    }

    /**
     * Track scroll depth
     */
    function trackScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = Math.round((scrollTop / documentHeight) * 100);

        UserMetrics.scrollDepth = scrollPercent;
        UserMetrics.maxScrollDepth = Math.max(UserMetrics.maxScrollDepth, scrollPercent);

        // Track milestone scrolls
        const milestones = [25, 50, 75, 90, 100];
        milestones.forEach(milestone => {
            if (scrollPercent >= milestone && !hasScrollMilestone(milestone)) {
                trackInteraction('scroll_milestone', { depth: milestone });
            }
        });

        updateActivity('scroll');
    }

    /**
     * Track clicks
     */
    function trackClick(e) {
        const element = e.target;
        const tagName = element.tagName.toLowerCase();
        
        let clickData = {
            type: 'click',
            element: tagName,
            timestamp: new Date().toISOString(),
            sessionId: UserMetrics.sessionId,
            page: UserMetrics.currentPage.url
        };

        // Enhanced data for specific elements
        if (element.id) clickData.elementId = element.id;
        if (element.className) clickData.elementClass = element.className;
        if (element.textContent) clickData.text = element.textContent.slice(0, 100);

        // Special handling for links
        if (tagName === 'a' || element.closest('a')) {
            const link = tagName === 'a' ? element : element.closest('a');
            clickData.href = link.href;
            clickData.linkText = link.textContent.trim();
            clickData.target = link.target;
            
            // Check if external link
            if (link.hostname !== window.location.hostname) {
                clickData.external = true;
                clickData.externalDomain = link.hostname;
            }
        }

        // Special handling for buttons
        if (tagName === 'button' || element.type === 'button' || element.role === 'button') {
            clickData.buttonType = element.type || 'button';
            clickData.buttonText = element.textContent.trim() || element.value;
        }

        UserMetrics.data.interactions.push(clickData);
        updateActivity('click');
        saveData();
    }

    /**
     * Track form submissions
     */
    function trackFormSubmission(e) {
        const form = e.target;
        const formData = {
            type: 'form_submission',
            timestamp: new Date().toISOString(),
            sessionId: UserMetrics.sessionId,
            page: UserMetrics.currentPage.url,
            formId: form.id || 'unnamed',
            formClass: form.className,
            action: form.action,
            method: form.method,
            fieldCount: form.elements.length
        };

        // Collect non-sensitive form field info
        const fields = [];
        for (let element of form.elements) {
            if (element.type !== 'password' && element.type !== 'hidden') {
                fields.push({
                    name: element.name,
                    type: element.type,
                    required: element.required,
                    hasValue: !!element.value
                });
            }
        }
        formData.fields = fields;

        UserMetrics.data.interactions.push(formData);
        updateActivity('form_submit');
        saveData();
    }

    /**
     * Track downloads
     */
    function trackDownload(link) {
        const download = {
            type: 'download',
            timestamp: new Date().toISOString(),
            sessionId: UserMetrics.sessionId,
            page: UserMetrics.currentPage.url,
            url: link.href,
            filename: getFilenameFromUrl(link.href),
            linkText: link.textContent.trim(),
            fileType: getFileExtension(link.href)
        };

        UserMetrics.data.downloads.push(download);
        updateActivity('download');
        saveData();
    }

    /**
     * Track general interactions
     */
    function trackInteraction(type, data = {}) {
        const interaction = {
            type: type,
            timestamp: new Date().toISOString(),
            sessionId: UserMetrics.sessionId,
            page: UserMetrics.currentPage.url,
            ...data
        };

        UserMetrics.data.interactions.push(interaction);
        updateActivity(type);
        saveData();
    }

    /**
     * Track window resize
     */
    function trackResize() {
        trackInteraction('resize', {
            viewport: {
                width: window.innerWidth,
                height: window.innerHeight
            }
        });
    }

    /**
     * Handle visibility change
     */
    function handleVisibilityChange() {
        if (document.hidden) {
            UserMetrics.isActive = false;
            trackInteraction('page_hidden');
        } else {
            UserMetrics.isActive = true;
            trackInteraction('page_visible');
            updateActivity('visible');
        }
    }

    /**
     * Handle page exit
     */
    function handlePageExit() {
        // Calculate time on page
        const timeOnPage = new Date() - new Date(UserMetrics.currentPage.enterTime);
        
        // Update current page data
        const pageIndex = UserMetrics.data.pages.findIndex(p => 
            p.sessionId === UserMetrics.sessionId && p.url === UserMetrics.currentPage.url
        );
        
        if (pageIndex !== -1) {
            UserMetrics.data.pages[pageIndex].exitTime = new Date().toISOString();
            UserMetrics.data.pages[pageIndex].timeOnPage = timeOnPage;
            UserMetrics.data.pages[pageIndex].maxScrollDepth = UserMetrics.maxScrollDepth;
        }

        trackInteraction('page_exit', {
            timeOnPage: timeOnPage,
            maxScrollDepth: UserMetrics.maxScrollDepth
        });

        saveData();
    }

    /**
     * Start activity monitoring
     */
    function startActivityMonitoring() {
        setInterval(() => {
            if (UserMetrics.isActive) {
                UserMetrics.timeOnPage += 1000; // Add 1 second
            }
        }, 1000);
    }

    /**
     * Update activity timestamp
     */
    function updateActivity(action) {
        UserMetrics.lastActivity = new Date();
        UserMetrics.isActive = true;
    }

    /**
     * Save data to localStorage
     */
    function saveData() {
        try {
            localStorage.setItem(CONFIG.storageKey, JSON.stringify(UserMetrics.data));
        } catch (error) {
            console.warn('Failed to save metrics data:', error);
        }
    }

    /**
     * Generate unique ID
     */
    function generateUniqueId() {
        return 'ag_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Get browser name from user agent
     */
    function getBrowserName(ua) {
        if (ua.includes('Chrome')) return 'Chrome';
        if (ua.includes('Firefox')) return 'Firefox';
        if (ua.includes('Safari')) return 'Safari';
        if (ua.includes('Edge')) return 'Edge';
        if (ua.includes('Opera')) return 'Opera';
        return 'Unknown';
    }

    /**
     * Get browser version from user agent
     */
    function getBrowserVersion(ua) {
        const match = ua.match(/(Chrome|Firefox|Safari|Edge|Opera)\/(\d+)/);
        return match ? match[2] : 'Unknown';
    }

    /**
     * Check if link is a download
     */
    function isDownloadLink(link) {
        if (link.download !== undefined) return true;
        
        const downloadExtensions = [
            'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
            'zip', 'rar', '7z', 'tar', 'gz',
            'jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg',
            'mp3', 'wav', 'mp4', 'avi', 'mov',
            'txt', 'csv', 'json', 'xml'
        ];
        
        const extension = getFileExtension(link.href);
        return downloadExtensions.includes(extension.toLowerCase());
    }

    /**
     * Get file extension from URL
     */
    function getFileExtension(url) {
        return url.split('.').pop().split('?')[0].split('#')[0];
    }

    /**
     * Get filename from URL
     */
    function getFilenameFromUrl(url) {
        return url.split('/').pop().split('?')[0].split('#')[0];
    }

    /**
     * Check if scroll milestone already tracked
     */
    function hasScrollMilestone(milestone) {
        return UserMetrics.data.interactions.some(i => 
            i.type === 'scroll_milestone' && 
            i.depth === milestone && 
            i.page === UserMetrics.currentPage.url &&
            i.sessionId === UserMetrics.sessionId
        );
    }

    /**
     * Debounce function
     */
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Generate comprehensive user report
     */
    function generateReport() {
        const data = UserMetrics.data;
        const currentSession = data.sessions[data.sessions.length - 1];
        
        let report = [];
        
        // Header
        report.push('='.repeat(60));
        report.push('ASHTON GRAY WEBSITE - USER ACTIVITY REPORT');
        report.push('='.repeat(60));
        report.push('');
        
        // User Overview
        report.push('USER OVERVIEW');
        report.push('-'.repeat(20));
        report.push(`User ID: ${UserMetrics.userId}`);
        report.push(`Current Session: ${UserMetrics.sessionId}`);
        report.push(`Report Generated: ${new Date().toLocaleString()}`);
        report.push(`Total Sessions: ${data.sessions.length}`);
        report.push(`Total Page Views: ${data.pages.length}`);
        report.push(`Total Interactions: ${data.interactions.length}`);
        report.push(`Total Downloads: ${data.downloads.length}`);
        report.push('');

        // Technical Profile
        report.push('TECHNICAL PROFILE');
        report.push('-'.repeat(20));
        const tech = data.technical;
        report.push(`Browser: ${tech.browser.browserName} ${tech.browser.browserVersion}`);
        report.push(`Platform: ${tech.browser.platform}`);
        report.push(`Device Type: ${tech.device.isMobile ? 'Mobile' : tech.device.isTablet ? 'Tablet' : 'Desktop'}`);
        report.push(`Screen Resolution: ${currentSession.screen.width}x${currentSession.screen.height}`);
        report.push(`Viewport: ${currentSession.viewport.width}x${currentSession.viewport.height}`);
        report.push(`Language: ${tech.browser.language}`);
        report.push(`Timezone: ${tech.location.timezone}`);
        if (tech.connection.available !== false) {
            report.push(`Connection: ${tech.connection.effectiveType || 'Unknown'}`);
        }
        report.push('');

        // Current Session
        report.push('CURRENT SESSION');
        report.push('-'.repeat(20));
        report.push(`Started: ${new Date(currentSession.startTime).toLocaleString()}`);
        report.push(`Landing Page: ${currentSession.landingPage}`);
        report.push(`Referrer: ${currentSession.referrer}`);
        report.push('');

        // User Journey
        report.push('USER JOURNEY');
        report.push('-'.repeat(20));
        
        const sessionPages = data.pages.filter(p => p.sessionId === UserMetrics.sessionId);
        sessionPages.forEach((page, index) => {
            report.push(`${index + 1}. ${page.title || 'Untitled Page'}`);
            report.push(`   URL: ${page.url}`);
            report.push(`   Visited: ${new Date(page.timestamp).toLocaleString()}`);
            if (page.timeOnPage) {
                report.push(`   Time on Page: ${formatDuration(page.timeOnPage)}`);
            }
            if (page.maxScrollDepth) {
                report.push(`   Max Scroll: ${page.maxScrollDepth}%`);
            }
            report.push('');
        });

        // Key Interactions
        const keyInteractions = data.interactions.filter(i => 
            i.sessionId === UserMetrics.sessionId && 
            ['form_submission', 'download', 'scroll_milestone'].includes(i.type)
        );
        
        if (keyInteractions.length > 0) {
            report.push('KEY INTERACTIONS');
            report.push('-'.repeat(20));
            keyInteractions.forEach(interaction => {
                report.push(`• ${formatInteraction(interaction)}`);
            });
            report.push('');
        }

        // Downloads
        const sessionDownloads = data.downloads.filter(d => d.sessionId === UserMetrics.sessionId);
        if (sessionDownloads.length > 0) {
            report.push('DOWNLOADS');
            report.push('-'.repeat(20));
            sessionDownloads.forEach(download => {
                report.push(`• ${download.filename} (${download.fileType})`);
                report.push(`  Downloaded: ${new Date(download.timestamp).toLocaleString()}`);
                report.push(`  From Page: ${download.page}`);
                report.push('');
            });
        }

        // Engagement Summary
        report.push('ENGAGEMENT SUMMARY');
        report.push('-'.repeat(20));
        const totalTime = sessionPages.reduce((sum, page) => sum + (page.timeOnPage || 0), 0);
        report.push(`Total Session Time: ${formatDuration(totalTime)}`);
        report.push(`Pages Visited: ${sessionPages.length}`);
        report.push(`Average Time per Page: ${formatDuration(totalTime / sessionPages.length)}`);
        
        const avgScroll = sessionPages.reduce((sum, page) => sum + (page.maxScrollDepth || 0), 0) / sessionPages.length;
        report.push(`Average Scroll Depth: ${Math.round(avgScroll)}%`);
        
        const clicks = data.interactions.filter(i => i.type === 'click' && i.sessionId === UserMetrics.sessionId);
        report.push(`Total Clicks: ${clicks.length}`);
        report.push('');

        // Footer
        report.push('='.repeat(60));
        report.push('End of Report');
        report.push('='.repeat(60));

        return report.join('\n');
    }

    /**
     * Format duration in human readable format
     */
    function formatDuration(ms) {
        if (!ms) return '0 seconds';
        
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        
        if (hours > 0) {
            return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
        } else if (minutes > 0) {
            return `${minutes}m ${seconds % 60}s`;
        } else {
            return `${seconds}s`;
        }
    }

    /**
     * Format interaction for report
     */
    function formatInteraction(interaction) {
        const time = new Date(interaction.timestamp).toLocaleTimeString();
        
        switch (interaction.type) {
            case 'form_submission':
                return `Form submitted at ${time} (${interaction.formId || 'unnamed form'})`;
            case 'download':
                return `Downloaded file at ${time}: ${interaction.filename}`;
            case 'scroll_milestone':
                return `Scrolled ${interaction.depth}% of page at ${time}`;
            default:
                return `${interaction.type} at ${time}`;
        }
    }

    /**
     * Get formatted report for external use
     */
    window.getUserMetricsReport = function() {
        return generateReport();
    };

    /**
     * Get raw data for external use
     */
    window.getUserMetricsData = function() {
        return UserMetrics.data;
    };

    /**
     * Clear all tracking data
     */
    window.clearUserMetrics = function() {
        localStorage.removeItem(CONFIG.storageKey);
        localStorage.removeItem(CONFIG.userIdKey);
        console.log('User metrics data cleared');
    };

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
