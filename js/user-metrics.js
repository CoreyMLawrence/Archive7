/**
 * User Metrics Tracking System
 * Comprehensive user behavior tracking without consent requirements
 */

(function () {
  'use strict';

  // Debug flag - set to true to enable console logs
  const DEBUG = false;

  // Configuration
  const CONFIG = {
    sessionTimeout: 30 * 60 * 1000, // 30 minutes
    activityCheckInterval: 5 * 60 * 1000, // Check for session timeout every 5 minutes
    scrollThreshold: 25, // Percentage increments to track
    timeThreshold: 5000, // Minimum time to count as engagement (5 seconds)
    storageKey: 'ag_user_metrics',
    userIdKey: 'ag_user_id',
    sessionKey: 'ag_current_session',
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
    sessionTimeoutInterval: null,
    data: {
      user: {},
      sessions: [],
      pages: [],
      interactions: [],
      downloads: [],
      technical: {},
    },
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

      // Start session timeout monitoring
      startSessionTimeoutCheck();

      DEBUG && console.debug('User Metrics initialized');

      // Collect approximate location data asynchronously (last to avoid interference)
      // Use requestAnimationFrame to ensure smooth execution
      requestAnimationFrame(() => {
        // Break up the work to prevent setTimeout violations
        setTimeout(() => {
          requestAnimationFrame(() => {
            collectApproximateLocation();
          });
        }, 1000); // Delay 1 second to ensure everything else is set up first
      });
    } catch (error) {
      DEBUG && console.error('Failed to initialize User Metrics:', error);
    }
  }

  /**
   * Generate or load existing user ID
   */
  function loadOrCreateUserId() {
    UserMetrics.userId = localStorage.getItem(CONFIG.userIdKey);

    if (!UserMetrics.userId) {
      UserMetrics.userId = generateUserFriendlyId();
      localStorage.setItem(CONFIG.userIdKey, UserMetrics.userId);
    }

    // Load existing data
    const stored = localStorage.getItem(CONFIG.storageKey);
    if (stored) {
      try {
        const parsedData = JSON.parse(stored);
        UserMetrics.data = { ...UserMetrics.data, ...parsedData };
      } catch (e) {
        DEBUG && console.warn('Failed to parse stored metrics data');
      }
    }
  }

  /**
   * Create a new session
   */
  function createSession() {
    // Check if we have a recent session
    const lastSession = sessionStorage.getItem(CONFIG.sessionKey);
    const now = new Date();

    if (lastSession) {
      try {
        const sessionData = JSON.parse(lastSession);
        const lastActivity = new Date(sessionData.lastActivity);
        const timeDiff = now - lastActivity;

        // If last activity was within session timeout, continue the session
        if (timeDiff < CONFIG.sessionTimeout) {
          UserMetrics.sessionId = sessionData.sessionId;
          UserMetrics.startTime = new Date(sessionData.startTime);
          UserMetrics.lastActivity = now;

          // Update session storage
          sessionStorage.setItem(
            CONFIG.sessionKey,
            JSON.stringify({
              sessionId: UserMetrics.sessionId,
              startTime: UserMetrics.startTime.toISOString(),
              lastActivity: now.toISOString(),
            })
          );

          DEBUG &&
            console.debug(
              'Continuing existing session:',
              UserMetrics.sessionId
            );
          return; // Don't create a new session
        } else {
          DEBUG &&
            console.debug(
              'Session expired, creating new session. Time since last activity:',
              formatDuration(timeDiff)
            );
          endCurrentSession('timeout');
        }
      } catch (e) {
        DEBUG && console.warn('Failed to parse session data');
      }
    }

    // Create new session
    UserMetrics.sessionId = generateSessionId();
    UserMetrics.startTime = now;
    UserMetrics.lastActivity = now;

    // Store session in sessionStorage
    sessionStorage.setItem(
      CONFIG.sessionKey,
      JSON.stringify({
        sessionId: UserMetrics.sessionId,
        startTime: UserMetrics.startTime.toISOString(),
        lastActivity: now.toISOString(),
      })
    );

    const session = {
      id: UserMetrics.sessionId,
      startTime: UserMetrics.startTime.toISOString(),
      endTime: null,
      endReason: null,
      duration: null,
      userAgent: navigator.userAgent,
      referrer: document.referrer || 'Direct',
      landingPage: window.location.href,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
      },
      screen: {
        width: screen.width,
        height: screen.height,
        colorDepth: screen.colorDepth,
      },
    };

    UserMetrics.data.sessions.push(session);
    DEBUG && console.debug('New session created:', UserMetrics.sessionId);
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
      capabilities: getCapabilities(),
    };

    // Check if we already have cached location data
    const cachedLocation = getCachedLocation();
    if (cachedLocation) {
      UserMetrics.data.technical.approximateLocation = cachedLocation;
      DEBUG && console.log('✅ Using cached location data:', cachedLocation);
    } else {
      // Start IP geolocation in the background only if we don't have cached data
      collectApproximateLocation();
    }
  }

  /**
   * Get cached location data if available
   */
  function getCachedLocation() {
    // Check session cache first (higher priority)
    const sessionLocation = sessionStorage.getItem('ag_session_location');
    if (sessionLocation) {
      try {
        const locationData = JSON.parse(sessionLocation);
        DEBUG && console.log('📋 Found session location cache');
        return locationData;
      } catch (e) {
        DEBUG && console.warn('Failed to parse session location data');
      }
    }

    // Check long-term cache
    const cachedLocation = localStorage.getItem('ag_location_cache');
    if (cachedLocation) {
      try {
        const locationData = JSON.parse(cachedLocation);
        const cacheAge = new Date() - new Date(locationData.timestamp);

        // Use cached data if it's less than 24 hours old
        if (cacheAge < 24 * 60 * 60 * 1000) {
          DEBUG &&
            console.log(
              '📋 Found location cache (age: ' +
                Math.round(cacheAge / (60 * 60 * 1000)) +
                ' hours)'
            );
          return locationData.location;
        }
      } catch (e) {
        console.warn('Failed to parse cached location data');
      }
    }

    return null;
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
      platform: getOperatingSystem(),
      cookieEnabled: navigator.cookieEnabled,
      onLine: navigator.onLine,
      vendor: navigator.vendor || 'Unknown',
      doNotTrack: navigator.doNotTrack,
      browserName: getBrowserName(ua),
      browserVersion: getBrowserVersion(ua),
    };
  }

  /**
   * Get device information
   */
  function getDeviceInfo() {
    return {
      isMobile:
        /Mobile|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        ),
      isTablet: /iPad|Android(?!.*Mobile)/i.test(navigator.userAgent),
      touchSupport: 'ontouchstart' in window,
      deviceMemory: navigator.deviceMemory || 'Unknown',
      hardwareConcurrency: navigator.hardwareConcurrency || 'Unknown',
      maxTouchPoints: navigator.maxTouchPoints || 0,
    };
  }

  /**
   * Get connection information
   */
  function getConnectionInfo() {
    const connection =
      navigator.connection ||
      navigator.mozConnection ||
      navigator.webkitConnection;
    if (connection) {
      let connectionType = connection.effectiveType;
      let connectionSpeed = connection.downlink; // Mbps

      // Make educated guesses based on speed and type
      let estimatedConnection = 'Internet Connection';

      if (connectionType === 'slow-2g' || connectionType === '2g') {
        estimatedConnection = 'Mobile Data (Slow)';
      } else if (connectionType === '3g') {
        estimatedConnection = 'Mobile Data (3G)';
      } else if (connectionType === '4g') {
        // 4G could be mobile or WiFi, use speed to guess
        if (connectionSpeed && connectionSpeed > 10) {
          estimatedConnection = 'WiFi or High-Speed Mobile';
        } else {
          estimatedConnection = 'Mobile Data (4G)';
        }
      } else if (connectionType === '5g') {
        estimatedConnection = 'Mobile Data (5G)';
      } else {
        // Unknown type, use speed to estimate
        if (connectionSpeed) {
          if (connectionSpeed > 25) {
            estimatedConnection = 'WiFi or Ethernet (Fast)';
          } else if (connectionSpeed > 10) {
            estimatedConnection = 'WiFi (Standard)';
          } else {
            estimatedConnection = 'Mobile Data or WiFi (Slow)';
          }
        }
      }

      return {
        effectiveType: estimatedConnection,
        speed: connectionSpeed ? `${connectionSpeed} Mbps` : null,
      };
    }
    return { effectiveType: 'Internet Connection' };
  }

  /**
   * Get location information (timezone only, no GPS)
   */
  function getLocationInfo() {
    return {
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      timezoneOffset: new Date().getTimezoneOffset(),
      locale: Intl.DateTimeFormat().resolvedOptions().locale,
    };
  }

  /**
   * Get user preferences
   */
  function getUserPreferences() {
    return {
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)')
        .matches,
      darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
      highContrast: window.matchMedia('(prefers-contrast: high)').matches,
    };
  }

  /**
   * Get browser capabilities
   */
  function getCapabilities() {
    return {
      localStorage: typeof Storage !== 'undefined',
      sessionStorage: typeof sessionStorage !== 'undefined',
      webGL: !!window.WebGLRenderingContext,
      canvas: !!document.createElement('canvas').getContext,
      geolocation: !!navigator.geolocation,
      notifications: 'Notification' in window,
      serviceWorker: 'serviceWorker' in navigator,
      webWorker: typeof Worker !== 'undefined',
    };
  }

  /**
   * Collect approximate location using IP-based geolocation
   * This runs asynchronously and updates the technical data when complete
   * Uses caching to avoid redundant requests
   */
  function collectApproximateLocation() {
    // Check if we already have location data cached
    const cachedLocation = localStorage.getItem('ag_location_cache');
    const sessionLocation = sessionStorage.getItem('ag_session_location');

    if (cachedLocation) {
      try {
        const locationData = JSON.parse(cachedLocation);
        const cacheAge = new Date() - new Date(locationData.timestamp);

        // Use cached data if it's less than 24 hours old
        if (cacheAge < 24 * 60 * 60 * 1000) {
          DEBUG &&
            console.log(
              '📋 Using cached location data (age: ' +
                Math.round(cacheAge / (60 * 60 * 1000)) +
                ' hours)'
            );
          UserMetrics.data.technical.approximateLocation =
            locationData.location;
          // Use requestAnimationFrame to prevent blocking
          requestAnimationFrame(() => {
            saveData();
          });
          return;
        }
      } catch (e) {
        DEBUG && console.warn('Failed to parse cached location data');
      }
    }

    // Check session cache (higher priority, fresher data)
    if (sessionLocation) {
      try {
        const locationData = JSON.parse(sessionLocation);
        DEBUG && console.log('📋 Using session location data');
        UserMetrics.data.technical.approximateLocation = locationData;
        // Use requestAnimationFrame to prevent blocking
        requestAnimationFrame(() => {
          saveData();
        });
        return;
      } catch (e) {
        DEBUG && console.warn('Failed to parse session location data');
      }
    }

    DEBUG &&
      console.log('🌍 Starting fresh IP geolocation request to ip-api.com...');

    // Use ip-api.com (free, CORS-enabled, no API key required)
    fetch('http://ip-api.com/json/')
      .then((response) => {
        DEBUG && console.log('📡 ip-api.com response status:', response.status);
        return response.json();
      })
      .then((data) => {
        DEBUG && console.log('📍 ip-api.com response data:', data);

        if (data && data.status === 'success') {
          const locationData = {
            city: data.city || 'Unknown',
            region: data.regionName || 'Unknown',
            country: data.country || 'Unknown',
            countryCode: data.countryCode || 'Unknown',
            timezone: data.timezone || 'Unknown',
            isp: data.isp || 'Unknown',
            source: 'IP Geolocation',
          };

          // Cache the location data
          cacheLocationData(locationData);

          // Add to technical data
          UserMetrics.data.technical.approximateLocation = locationData;
          // Use requestAnimationFrame to prevent blocking
          requestAnimationFrame(() => {
            saveData();
          });
          DEBUG &&
            console.log(
              '✅ Fresh location collected and cached:',
              locationData
            );
        } else {
          DEBUG &&
            console.warn('⚠️ ip-api.com returned error or invalid data:', data);
          // Try HTTPS version if HTTP failed
          tryHTTPSLocation();
        }
      })
      .catch((error) => {
        DEBUG && console.warn('❌ ip-api.com (HTTP) failed:', error);
        DEBUG && console.log('🔄 Trying HTTPS version...');
        tryHTTPSLocation();
      });
  }

  /**
   * Cache location data for future use
   */
  function cacheLocationData(locationData) {
    // Use requestAnimationFrame to prevent blocking
    requestAnimationFrame(() => {
      try {
        // Save to session cache (lasts for current session)
        sessionStorage.setItem(
          'ag_session_location',
          JSON.stringify(locationData)
        );

        // Save to long-term cache with timestamp (24-hour expiry)
        const cacheData = {
          location: locationData,
          timestamp: new Date().toISOString(),
        };
        localStorage.setItem('ag_location_cache', JSON.stringify(cacheData));

        DEBUG && console.log('💾 Location data cached for future use');
      } catch (error) {
        DEBUG && console.warn('Failed to cache location data:', error);
      }
    });
  }

  /**
   * Try HTTPS geolocation service
   */
  function tryHTTPSLocation() {
    fetch('https://ipapi.co/json/')
      .then((response) => {
        DEBUG &&
          console.log('📡 ipapi.co (HTTPS) response status:', response.status);
        return response.json();
      })
      .then((data) => {
        DEBUG && console.log('📍 ipapi.co (HTTPS) response data:', data);

        if (data && !data.error) {
          const locationData = {
            city: data.city || 'Unknown',
            region: data.region || 'Unknown',
            country: data.country_name || 'Unknown',
            countryCode: data.country_code || 'Unknown',
            timezone: data.timezone || 'Unknown',
            isp: data.org || 'Unknown',
            source: 'IP Geolocation (HTTPS)',
          };

          // Cache the location data
          cacheLocationData(locationData);

          UserMetrics.data.technical.approximateLocation = locationData;
          // Use requestAnimationFrame to prevent blocking
          requestAnimationFrame(() => {
            saveData();
          });
          DEBUG &&
            console.log(
              '✅ HTTPS location collected and cached:',
              locationData
            );
        } else {
          DEBUG && console.warn('⚠️ ipapi.co (HTTPS) returned error:', data);
          tryFallbackLocation();
        }
      })
      .catch((error) => {
        DEBUG && console.warn('❌ HTTPS geolocation failed:', error);
        tryFallbackLocation();
      });
  }

  /**
   * Final fallback - just get IP
   */
  function tryFallbackLocation() {
    DEBUG && console.log('🔄 Trying final fallback: api.ipify.org...');

    fetch('https://api.ipify.org?format=json')
      .then((response) => {
        DEBUG && console.log('📡 ipify.org response status:', response.status);
        return response.json();
      })
      .then((ipData) => {
        DEBUG && console.log('📍 ipify.org response data:', ipData);

        if (ipData && ipData.ip) {
          const locationData = {
            city: 'Unknown',
            region: 'Unknown',
            country: 'Unknown',
            countryCode: 'Unknown',
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            isp: 'Unknown',
            ip: ipData.ip,
            source: 'IP Only',
          };

          // Cache the location data
          cacheLocationData(locationData);

          UserMetrics.data.technical.approximateLocation = locationData;
          // Use requestAnimationFrame to prevent blocking
          requestAnimationFrame(() => {
            saveData();
          });
          DEBUG &&
            console.log(
              '✅ Fallback location data collected and cached:',
              locationData
            );
        } else {
          setBrowserOnlyLocation();
        }
      })
      .catch((fallbackError) => {
        DEBUG && console.error('❌ All IP services failed:', fallbackError);
        setBrowserOnlyLocation();
      });
  }

  /**
   * Set browser-only location data
   */
  function setBrowserOnlyLocation() {
    const locationData = {
      city: 'Unknown',
      region: 'Unknown',
      country: 'Unknown',
      countryCode: 'Unknown',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      isp: 'Unknown',
      source: 'Browser Timezone Only',
    };

    // Cache the location data
    cacheLocationData(locationData);

    UserMetrics.data.technical.approximateLocation = locationData;
    // Use requestAnimationFrame to prevent blocking
    requestAnimationFrame(() => {
      saveData();
    });
    DEBUG &&
      console.log(
        '🔧 Browser-only location data saved:',
        UserMetrics.data.technical.approximateLocation
      );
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
      enterTime: new Date(),
      referrer: document.referrer || 'Direct',
    };
  }

  /**
   * Setup event listeners for various interactions
   */
  function setupEventListeners() {
    // Scroll tracking - use throttling for better performance
    let scrollTimeout;
    let lastScrollTime = 0;
    const scrollThrottle = 100; // Throttle to 100ms

    window.addEventListener('scroll', function () {
      const now = Date.now();

      // Only track scroll if enough time has passed
      if (now - lastScrollTime >= scrollThrottle) {
        if (scrollTimeout) {
          clearTimeout(scrollTimeout);
        }

        scrollTimeout = setTimeout(() => {
          trackScroll();
          lastScrollTime = now;
        }, 50); // Small delay to batch scroll events
      }
    });

    // Click tracking
    document.addEventListener('click', trackClick);

    // Form tracking
    document.addEventListener('submit', trackFormSubmission);

    // Download tracking - Enhanced to catch multiple scenarios
    document.addEventListener('click', function (e) {
      const link = e.target.closest('a');
      if (link && isDownloadLink(link)) {
        trackDownload(link);
      }
    });

    // Track downloads triggered by buttons with data attributes or specific IDs
    document.addEventListener('click', function (e) {
      const button = e.target.closest('button');
      if (button) {
        // Check for brochure download buttons
        if (
          button.id === 'download-brochure-btn' ||
          button.hasAttribute('data-brochure')
        ) {
          const brochureUrl = button.getAttribute('data-brochure');
          if (brochureUrl) {
            trackDownload({
              href: brochureUrl,
              textContent: button.textContent.trim(),
            });
          }
        }

        // Check for any button that might trigger a download based on text content
        const buttonText = button.textContent.toLowerCase().trim();
        if (
          buttonText.includes('download') ||
          buttonText.includes('brochure') ||
          buttonText.includes('pdf') ||
          buttonText.includes('flyer')
        ) {
          // Look for data attributes that might contain URLs
          const possibleUrls = [
            button.getAttribute('data-url'),
            button.getAttribute('data-href'),
            button.getAttribute('data-file'),
            button.getAttribute('data-download'),
            button.getAttribute('data-brochure'),
          ].filter(Boolean);

          if (possibleUrls.length > 0) {
            possibleUrls.forEach((url) => {
              if (url && (url.includes('.pdf') || url.includes('download'))) {
                trackDownload({
                  href: url,
                  textContent: button.textContent.trim(),
                });
              }
            });
          }
        }
      }
    });

    // Monitor for programmatic downloads (when window.open is called with download intent)
    const originalWindowOpen = window.open;
    window.open = function (url, target, features) {
      if (
        url &&
        (url.includes('.pdf') ||
          url.includes('download') ||
          (target && target.includes('download')))
      ) {
        trackDownload({
          href: url,
          textContent: 'Programmatic Download',
        });
      }
      return originalWindowOpen.call(this, url, target, features);
    };

    // Monitor for anchor downloads created dynamically
    const originalCreateElement = document.createElement;
    document.createElement = function (tagName) {
      const element = originalCreateElement.call(this, tagName);
      if (tagName.toLowerCase() === 'a') {
        // Override click to catch dynamic download links
        const originalClick = element.click;
        element.click = function () {
          if (isDownloadLink(this)) {
            trackDownload(this);
          }
          return originalClick.call(this);
        };
      }
      return element;
    };

    // Monitor for blob downloads (for dynamically generated files)
    const originalCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = function (blob) {
      const url = originalCreateObjectURL.call(this, blob);

      // Set up a listener for when this blob URL might be used for download
      // Use setTimeout for better performance
      setTimeout(() => {
        const links = document.querySelectorAll(`a[href="${url}"]`);
        if (links.length > 0) {
          // Process links in chunks to avoid blocking
          const processLinks = (startIndex = 0) => {
            const chunkSize = 5;
            const endIndex = Math.min(startIndex + chunkSize, links.length);

            for (let i = startIndex; i < endIndex; i++) {
              const link = links[i];
              if (link.download || isDownloadLink(link)) {
                // Track potential blob download
                const observer = new MutationObserver(() => {
                  if (
                    link.click.toString() !==
                    'function click() { [native code] }'
                  ) {
                    trackDownload({
                      href: url,
                      textContent: link.textContent || 'Generated File',
                    });
                  }
                });
                observer.observe(link, { attributes: true });
              }
            }

            // Process next chunk if needed with setTimeout
            if (endIndex < links.length) {
              setTimeout(() => processLinks(endIndex), 10);
            }
          };

          processLinks();
        }
      }, 100);

      return url;
    };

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
      enterTime: UserMetrics.currentPage.enterTime.toISOString(),
      sessionId: UserMetrics.sessionId,
      timestamp: new Date().toISOString(),
      pageLoadTime: performance.timing
        ? performance.timing.loadEventEnd - performance.timing.navigationStart
        : null,
    };

    UserMetrics.data.pages.push(pageView);
    // Use microtask to prevent blocking
    Promise.resolve().then(() => {
      saveData();
    });
  }

  /**
   * Track scroll depth
   */
  function trackScroll() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const documentHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = Math.round((scrollTop / documentHeight) * 100);

    UserMetrics.scrollDepth = scrollPercent;
    UserMetrics.maxScrollDepth = Math.max(
      UserMetrics.maxScrollDepth,
      scrollPercent
    );

    // Track milestone scrolls
    const milestones = [25, 50, 75, 90, 100];
    milestones.forEach((milestone) => {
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
      page: UserMetrics.currentPage.url,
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
    if (
      tagName === 'button' ||
      element.type === 'button' ||
      element.role === 'button'
    ) {
      clickData.buttonType = element.type || 'button';
      clickData.buttonText = element.textContent.trim() || element.value;
    }

    UserMetrics.data.interactions.push(clickData);
    updateActivity('click');
    // Use requestAnimationFrame to prevent blocking
    requestAnimationFrame(() => {
      saveData();
    });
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
      fieldCount: form.elements.length,
    };

    // Collect non-sensitive form field info
    const fields = [];
    for (let element of form.elements) {
      if (element.type !== 'password' && element.type !== 'hidden') {
        fields.push({
          name: element.name,
          type: element.type,
          required: element.required,
          hasValue: !!element.value,
        });
      }
    }
    formData.fields = fields;

    UserMetrics.data.interactions.push(formData);
    updateActivity('form_submit');
    // Use requestAnimationFrame to prevent blocking
    requestAnimationFrame(() => {
      saveData();
    });
  }

  /**
   * Track downloads
   */
  function trackDownload(link) {
    // Handle both real DOM links and synthetic link objects
    const url = link.href || link.url;
    const linkText = link.textContent
      ? link.textContent.trim()
      : link.text
        ? link.text.trim()
        : 'Unknown';

    const download = {
      type: 'download',
      timestamp: new Date().toISOString(),
      sessionId: UserMetrics.sessionId,
      page: UserMetrics.currentPage.url,
      url: url,
      filename: getFilenameFromUrl(url),
      linkText: linkText,
      fileType: getFileExtension(url),
      downloadMethod:
        link.download !== undefined
          ? 'explicit'
          : link.href
            ? 'link'
            : 'programmatic',
    };

    // Avoid duplicate downloads within a short time frame
    const recentDownloads = UserMetrics.data.downloads.filter((d) => {
      const timeDiff = new Date() - new Date(d.timestamp);
      return timeDiff < 2000 && d.url === url; // 2 second window
    });

    if (recentDownloads.length === 0) {
      UserMetrics.data.downloads.push(download);
      updateActivity('download');
      // Use requestAnimationFrame to prevent blocking
      requestAnimationFrame(() => {
        saveData();
      });

      DEBUG &&
        console.debug(
          'Download tracked:',
          download.filename,
          'from',
          download.page
        );
    }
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
      ...data,
    };

    UserMetrics.data.interactions.push(interaction);
    updateActivity(type);
    // Use microtask to prevent blocking
    Promise.resolve().then(() => {
      saveData();
    });
  }

  /**
   * Track window resize
   */
  function trackResize() {
    trackInteraction('resize', {
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
      },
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
    const timeOnPage = new Date() - UserMetrics.currentPage.enterTime;

    // Update current page data
    const pageIndex = UserMetrics.data.pages.findIndex(
      (p) =>
        p.sessionId === UserMetrics.sessionId &&
        p.url === UserMetrics.currentPage.url
    );

    if (pageIndex !== -1) {
      UserMetrics.data.pages[pageIndex].exitTime = new Date().toISOString();
      UserMetrics.data.pages[pageIndex].timeOnPage = timeOnPage;
      UserMetrics.data.pages[pageIndex].maxScrollDepth =
        UserMetrics.maxScrollDepth;
    }

    trackInteraction('page_exit', {
      timeOnPage: timeOnPage,
      maxScrollDepth: UserMetrics.maxScrollDepth,
    });

    // Update session storage with final activity
    updateActivity('page_exit');

    // End session if user is leaving
    endCurrentSession('page_exit');

    // Use microtask to prevent blocking
    Promise.resolve().then(() => {
      saveData();
    });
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

    // Update session storage
    if (sessionStorage.getItem(CONFIG.sessionKey)) {
      const sessionData = JSON.parse(sessionStorage.getItem(CONFIG.sessionKey));
      sessionData.lastActivity = UserMetrics.lastActivity.toISOString();
      sessionStorage.setItem(CONFIG.sessionKey, JSON.stringify(sessionData));
    }
  }

  // Debounced save function to prevent frequent localStorage writes
  const debouncedSave = debounce(() => {
    // Use a more efficient approach that doesn't block the main thread
    try {
      // Prepare the data string outside of requestAnimationFrame
      const dataString = JSON.stringify(UserMetrics.data);

      // Use a microtask to avoid blocking the main thread
      Promise.resolve().then(() => {
        try {
          localStorage.setItem(CONFIG.storageKey, dataString);
        } catch (error) {
          DEBUG && console.warn('Failed to save metrics data:', error);
        }
      });
    } catch (error) {
      DEBUG && console.warn('Failed to prepare metrics data:', error);
    }
  }, 1000); // Save at most once per second

  function saveData() {
    debouncedSave();
  }

  /**
   * Generate unique ID
   */
  function generateUniqueId() {
    return 'ag_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Generate user-friendly ID
   */
  function generateUserFriendlyId() {
    const adjectives = [
      'Swift',
      'Bold',
      'Bright',
      'Quick',
      'Smart',
      'Cool',
      'Fast',
      'Wise',
      'Sharp',
      'Strong',
    ];
    const nouns = [
      'Eagle',
      'Tiger',
      'Wolf',
      'Bear',
      'Fox',
      'Lion',
      'Hawk',
      'Shark',
      'Falcon',
      'Panther',
    ];
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const num = Math.floor(Math.random() * 1000);
    return `${adj}${noun}${num}`;
  }

  /**
   * Generate session ID
   */
  function generateSessionId() {
    const now = new Date();
    const dateStr =
      now.getFullYear().toString().slice(-2) +
      String(now.getMonth() + 1).padStart(2, '0') +
      String(now.getDate()).padStart(2, '0');
    const timeStr =
      String(now.getHours()).padStart(2, '0') +
      String(now.getMinutes()).padStart(2, '0');
    return `S${dateStr}-${timeStr}`;
  }

  /**
   * Get operating system in user-friendly format
   */
  function getOperatingSystem() {
    const platform = navigator.platform.toLowerCase();
    const userAgent = navigator.userAgent.toLowerCase();

    if (platform.includes('win')) return 'Windows';
    if (platform.includes('mac')) return 'macOS';
    if (platform.includes('linux')) return 'Linux';
    if (platform.includes('iphone') || platform.includes('ipad')) return 'iOS';
    if (userAgent.includes('android')) return 'Android';

    return 'Unknown';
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
    // Check for explicit download attribute
    if (link.download !== undefined && link.download !== '') return true;

    // Get the href and check if it's a real file download
    const href = link.href;
    if (!href) return false;

    // Convert to lowercase for case-insensitive matching
    const lowerHref = href.toLowerCase();

    // Check for PDF specifically (high priority for this website)
    if (lowerHref.includes('.pdf')) return true;

    // Check for common download indicators in the URL
    if (lowerHref.includes('download') || lowerHref.includes('attachment'))
      return true;

    // Skip if it's a navigation link (same domain, no file extension, or has hash/query params for navigation)
    const currentDomain = window.location.hostname;
    const linkUrl = new URL(href, window.location.origin);

    // If it's same domain and looks like a page navigation, skip it
    if (linkUrl.hostname === currentDomain) {
      const pathname = linkUrl.pathname;
      // Skip if it ends with / (directory) or has no extension and no explicit download
      if (
        pathname.endsWith('/') ||
        (!pathname.includes('.') && !link.download)
      ) {
        return false;
      }
    }

    // Check for actual file extensions that indicate downloads
    const downloadExtensions = [
      'pdf',
      'doc',
      'docx',
      'xls',
      'xlsx',
      'ppt',
      'pptx',
      'zip',
      'rar',
      '7z',
      'tar',
      'gz',
      'mp3',
      'wav',
      'mp4',
      'avi',
      'mov',
      'wmv',
      'txt',
      'csv',
      'json',
      'xml',
      'exe',
      'msi',
      'dmg',
      'pkg',
      'jpg',
      'jpeg',
      'png',
      'gif',
    ];

    const extension = getFileExtension(href);
    if (downloadExtensions.includes(extension.toLowerCase())) return true;

    // Check link text for download indicators
    const linkText = link.textContent ? link.textContent.toLowerCase() : '';
    if (
      linkText.includes('download') ||
      linkText.includes('brochure') ||
      linkText.includes('pdf') ||
      linkText.includes('flyer')
    ) {
      return true;
    }

    // Check for data attributes that suggest download
    const dataAttrs = ['data-download', 'data-file', 'data-brochure'];
    for (const attr of dataAttrs) {
      if (link.hasAttribute(attr)) return true;
    }

    return false;
  }

  /**
   * Get file extension from URL
   */
  function getFileExtension(url) {
    if (!url) return '';
    try {
      const pathname = new URL(url, window.location.origin).pathname;
      return pathname.split('.').pop().split('?')[0].split('#')[0];
    } catch (e) {
      return url.split('.').pop().split('?')[0].split('#')[0];
    }
  }

  /**
   * Get filename from URL
   */
  function getFilenameFromUrl(url) {
    if (!url) return 'Unknown File';
    try {
      const pathname = new URL(url, window.location.origin).pathname;
      return (
        pathname.split('/').pop().split('?')[0].split('#')[0] || 'Unknown File'
      );
    } catch (e) {
      return url.split('/').pop().split('?')[0].split('#')[0] || 'Unknown File';
    }
  }

  /**
   * Check if scroll milestone already tracked
   */
  function hasScrollMilestone(milestone) {
    return UserMetrics.data.interactions.some(
      (i) =>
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
        // Use microtask to prevent blocking
        Promise.resolve().then(() => {
          func(...args);
        });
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

    // Ensure we have valid data before generating report
    if (!data || !UserMetrics.userId) {
      return 'User Metrics: No data available. Please wait for initialization to complete.';
    }

    let report = [];

    // User Overview
    report.push('USER OVERVIEW');
    report.push('-'.repeat(20));
    report.push(`User ID: ${UserMetrics.userId}`);
    report.push(`Current Session: ${UserMetrics.sessionId}`);
    report.push(`Report Generated: ${new Date().toLocaleString()}`);

    // Count only current session data
    const currentSessionPages = data.pages.filter(
      (p) => p.sessionId === UserMetrics.sessionId
    );
    const currentSessionInteractions = data.interactions.filter(
      (i) => i.sessionId === UserMetrics.sessionId
    );
    const currentSessionDownloads = data.downloads.filter(
      (d) => d.sessionId === UserMetrics.sessionId
    );

    report.push(`Total Sessions: ${data.sessions.length}`);
    report.push(`Current Session Pages: ${currentSessionPages.length}`);
    report.push(
      `Current Session Interactions: ${currentSessionInteractions.length}`
    );
    report.push(`Current Session Downloads: ${currentSessionDownloads.length}`);
    report.push('');

    // Technical Profile
    report.push('TECHNICAL PROFILE');
    report.push('-'.repeat(20));
    const tech = data.technical;
    if (tech && tech.browser) {
      report.push(
        `Browser: ${tech.browser.browserName || 'Unknown'} ${tech.browser.browserVersion || ''}`
      );
      report.push(`Operating System: ${tech.browser.platform || 'Unknown'}`);
      report.push(`Language: ${tech.browser.language || 'Unknown'}`);
    }
    if (tech && tech.device) {
      report.push(
        `Device Type: ${tech.device.isMobile ? 'Mobile' : tech.device.isTablet ? 'Tablet' : 'Desktop'}`
      );
    }
    if (currentSession && currentSession.screen) {
      report.push(
        `Screen Size: ${currentSession.screen.width}x${currentSession.screen.height}`
      );
    }
    if (currentSession && currentSession.viewport) {
      report.push(
        `Window Size: ${currentSession.viewport.width}x${currentSession.viewport.height}`
      );
    }
    if (tech && tech.location) {
      report.push(`Location: ${tech.location.timezone || 'Unknown'}`);
    }

    // Add approximate location if available
    if (tech.approximateLocation) {
      const loc = tech.approximateLocation;
      if (loc.city !== 'Unknown' && loc.region !== 'Unknown') {
        report.push(
          `Approximate Location: ${loc.city}, ${loc.region}, ${loc.country}`
        );
      } else if (loc.country !== 'Unknown') {
        report.push(`Approximate Location: ${loc.country}`);
      } else {
        report.push(`Approximate Location: Unknown`);
      }
    }

    report.push('');

    // Current Session
    report.push('CURRENT SESSION');
    report.push('-'.repeat(20));
    if (currentSession) {
      report.push(
        `Started: ${new Date(currentSession.startTime).toLocaleString()}`
      );
      report.push(`Landing Page: ${currentSession.landingPage || 'Unknown'}`);
      report.push(`Referrer: ${currentSession.referrer || 'Unknown'}`);

      // Calculate session duration
      const sessionDuration = new Date() - new Date(currentSession.startTime);
      report.push(`Session Duration: ${formatDuration(sessionDuration)}`);
    } else {
      report.push('Session information not available');
    }
    report.push('');

    // User Journey
    report.push('USER JOURNEY');
    report.push('-'.repeat(20));

    const sessionPages = data.pages.filter(
      (p) => p.sessionId === UserMetrics.sessionId
    );
    sessionPages.forEach((page, index) => {
      report.push(`${index + 1}. ${page.title || 'Untitled Page'}`);
      report.push(`   URL: ${page.url}`);
      report.push(`   Visited: ${new Date(page.enterTime).toLocaleString()}`);
      if (page.timeOnPage) {
        report.push(`   Time on Page: ${formatDuration(page.timeOnPage)}`);
      } else if (
        index === sessionPages.length - 1 &&
        UserMetrics.currentPage &&
        UserMetrics.currentPage.enterTime
      ) {
        // Calculate current page time
        const currentPageTime = new Date() - UserMetrics.currentPage.enterTime;
        report.push(
          `   Time on Page: ${formatDuration(currentPageTime)} (ongoing)`
        );
      }
      if (page.maxScrollDepth) {
        report.push(`   Max Scroll: ${page.maxScrollDepth}%`);
      } else if (index === sessionPages.length - 1) {
        report.push(`   Max Scroll: ${UserMetrics.maxScrollDepth}%`);
      }

      // Add scroll milestones for this page
      const pageScrollMilestones = data.interactions.filter(
        (i) =>
          i.type === 'scroll_milestone' &&
          i.sessionId === UserMetrics.sessionId &&
          i.page === page.url
      );

      if (pageScrollMilestones.length > 0) {
        report.push(`   Scroll Progress:`);
        const milestones = pageScrollMilestones.sort(
          (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
        );

        milestones.forEach((m) => {
          report.push(
            `     • ${m.depth}% at ${new Date(m.timestamp).toLocaleTimeString()}`
          );
        });
      }

      // Add downloads for this page
      const pageDownloads = data.downloads.filter(
        (d) => d.sessionId === UserMetrics.sessionId && d.page === page.url
      );

      if (pageDownloads.length > 0) {
        const downloadList = pageDownloads
          .map(
            (d) =>
              `${d.filename || 'Unknown File'} (${new Date(d.timestamp).toLocaleTimeString()})`
          )
          .join(', ');
        report.push(`   Downloads: ${downloadList}`);
      }

      report.push('');
    });

    // Key Interactions (excluding scroll milestones since they're now in user journey)
    const keyInteractions = data.interactions.filter(
      (i) =>
        i.sessionId === UserMetrics.sessionId &&
        ['form_submission', 'download'].includes(i.type)
    );

    if (keyInteractions.length > 0) {
      report.push('KEY INTERACTIONS');
      report.push('-'.repeat(20));
      keyInteractions.forEach((interaction) => {
        report.push(`• ${formatInteraction(interaction)}`);
      });
      report.push('');
    }

    // Downloads
    const sessionDownloads = data.downloads.filter(
      (d) => d.sessionId === UserMetrics.sessionId
    );
    if (sessionDownloads.length > 0) {
      report.push('DOWNLOADS');
      report.push('-'.repeat(20));
      sessionDownloads.forEach((download) => {
        report.push(`• ${download.filename || 'Unknown File'}`);
        report.push(
          `  Downloaded: ${new Date(download.timestamp).toLocaleString()}`
        );
        report.push(`  From Page: ${download.page}`);
        if (download.linkText) {
          report.push(`  Link Text: "${download.linkText}"`);
        }
        report.push('');
      });
    }

    // Engagement Summary
    report.push('ENGAGEMENT SUMMARY');
    report.push('-'.repeat(20));

    // Calculate total time including current page
    let totalTime = sessionPages.reduce(
      (sum, page) => sum + (page.timeOnPage || 0),
      0
    );
    if (
      sessionPages.length > 0 &&
      UserMetrics.currentPage &&
      UserMetrics.currentPage.enterTime
    ) {
      // Add current page time
      const currentPageTime = new Date() - UserMetrics.currentPage.enterTime;
      totalTime += currentPageTime;
    }

    report.push(`Total Session Time: ${formatDuration(totalTime)}`);
    report.push(`Pages Visited: ${sessionPages.length}`);
    if (sessionPages.length > 0) {
      report.push(
        `Average Time per Page: ${formatDuration(totalTime / sessionPages.length)}`
      );
    }

    // Calculate average scroll depth including current page
    let totalScroll = sessionPages.reduce(
      (sum, page) => sum + (page.maxScrollDepth || 0),
      0
    );
    totalScroll += UserMetrics.maxScrollDepth;
    const avgScroll = totalScroll / (sessionPages.length || 1);
    report.push(`Average Scroll Depth: ${Math.round(avgScroll)}%`);

    const clicks = data.interactions.filter(
      (i) => i.type === 'click' && i.sessionId === UserMetrics.sessionId
    );
    report.push(`Total Clicks: ${clicks.length}`);
    report.push('');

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
  window.getUserMetricsReport = function () {
    return generateReport();
  };

  /**
   * Get raw data for external use
   */
  window.getUserMetricsData = function () {
    return UserMetrics.data;
  };

  /**
   * Clear all tracking data
   */
  window.clearUserMetrics = function () {
    localStorage.removeItem(CONFIG.storageKey);
    localStorage.removeItem(CONFIG.userIdKey);
    sessionStorage.removeItem(CONFIG.sessionKey);
    DEBUG && console.log('User metrics data cleared');
  };

  /**
   * Clear only current session data
   */
  window.clearCurrentSession = function () {
    const userId = UserMetrics.userId;
    const userData = UserMetrics.data;

    // End current session properly
    endCurrentSession('manual_clear');

    // Remove current session data
    userData.sessions = userData.sessions.filter(
      (s) => s.id !== UserMetrics.sessionId
    );
    userData.pages = userData.pages.filter(
      (p) => p.sessionId !== UserMetrics.sessionId
    );
    userData.interactions = userData.interactions.filter(
      (i) => i.sessionId !== UserMetrics.sessionId
    );
    userData.downloads = userData.downloads.filter(
      (d) => d.sessionId !== UserMetrics.sessionId
    );

    // Save updated data
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(userData));

    DEBUG && console.log('Current session data cleared');
  };

  /**
   * Start session timeout monitoring
   */
  function startSessionTimeoutCheck() {
    // Clear any existing interval
    if (UserMetrics.sessionTimeoutInterval) {
      clearInterval(UserMetrics.sessionTimeoutInterval);
    }

    UserMetrics.sessionTimeoutInterval = setInterval(() => {
      checkSessionTimeout();
    }, CONFIG.activityCheckInterval);
  }

  /**
   * Check if session has timed out
   */
  function checkSessionTimeout() {
    if (!UserMetrics.lastActivity || !UserMetrics.sessionId) return;

    const now = new Date();
    const timeSinceLastActivity = now - UserMetrics.lastActivity;

    if (timeSinceLastActivity >= CONFIG.sessionTimeout) {
      DEBUG &&
        console.debug(
          'Session timed out after',
          formatDuration(timeSinceLastActivity)
        );
      endCurrentSession('timeout');
      createSession(); // Start a new session
    }
  }

  /**
   * End the current session
   */
  function endCurrentSession(reason = 'manual') {
    if (!UserMetrics.sessionId) return;

    const now = new Date();
    const sessionIndex = UserMetrics.data.sessions.findIndex(
      (s) => s.id === UserMetrics.sessionId
    );

    if (sessionIndex !== -1) {
      const session = UserMetrics.data.sessions[sessionIndex];
      session.endTime = now.toISOString();
      session.endReason = reason;
      session.duration = now - new Date(session.startTime);

      DEBUG &&
        console.debug(
          `Session ${UserMetrics.sessionId} ended due to ${reason}. Duration: ${formatDuration(session.duration)}`
        );
    }

    // Clear session storage
    sessionStorage.removeItem(CONFIG.sessionKey);

    // Track session end interaction
    trackInteraction('session_end', {
      reason: reason,
      sessionDuration: now - UserMetrics.startTime,
    });

    // Use microtask to prevent blocking
    Promise.resolve().then(() => {
      saveData();
    });
  }

  /**
   * Get session status and timeout information
   */
  window.getSessionStatus = function () {
    if (!UserMetrics.sessionId || !UserMetrics.lastActivity) {
      return { active: false, timeUntilTimeout: 0 };
    }

    const now = new Date();
    const timeSinceLastActivity = now - UserMetrics.lastActivity;
    const timeUntilTimeout = CONFIG.sessionTimeout - timeSinceLastActivity;

    return {
      active: timeUntilTimeout > 0,
      sessionId: UserMetrics.sessionId,
      timeSinceLastActivity: formatDuration(timeSinceLastActivity),
      timeUntilTimeout:
        timeUntilTimeout > 0 ? formatDuration(timeUntilTimeout) : '0 seconds',
      sessionDuration: formatDuration(now - UserMetrics.startTime),
      lastActivity: UserMetrics.lastActivity.toLocaleString(),
    };
  };

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
