# SEO Optimization & Sitemap Documentation

## Overview

This document outlines the comprehensive SEO optimization and sitemap generation system implemented for the Ashton Gray Development website. The system provides robust search engine optimization for both AI crawlers and traditional search engines.

## Features

### 1. **Automatic Sitemap Generation**

- **XML Sitemap** (`sitemap.xml`) - Standard format for search engines
- **JSON Sitemap** (`sitemap.json`) - Developer and AI-friendly format
- **Robots.txt** - Crawler directives and sitemap location

### 2. **Structured Data Implementation**

- Real Estate Listing schema for individual properties
- Collection Page schema for property listings
- Search Action schema for property search functionality
- Organization schema for company information

### 3. **Dynamic SEO Enhancement**

- Hidden SEO content for search engines on dynamic pages
- Property-specific meta tags and structured data
- Social media optimization (Open Graph, Twitter Cards)

### 4. **Build Process Integration**

- Automatic generation during property builds
- Standalone scripts for manual execution
- Error handling and fallback mechanisms

## File Structure

```
automation/
├── sitemap-generator.js     # Main sitemap generation
├── seo-enhancer.js         # SEO content enhancement
└── build-properties.js     # Integrated build process

Generated Files:
├── sitemap.xml             # XML sitemap for search engines
├── sitemap.json            # JSON sitemap for developers/AI
└── robots.txt              # Crawler directives
```

## Script Usage

### Automatic (Recommended)

The SEO system runs automatically during the build process:

```bash
npm run build              # Full build with SEO
npm run build:properties   # Properties + SEO + Sitemap
```

### Manual Execution

Run individual components as needed:

```bash
npm run build:sitemap      # Generate sitemap only
npm run build:seo          # Enhance SEO content only
```

## Sitemap Generator Features

### URL Discovery

- **Static Pages**: Homepage, team, legal pages
- **Dynamic Properties**: All property pages from Sanity CMS
- **Additional Pages**: Admin, utilities, other discoverable content

### Prioritization System

- **Homepage**: 1.0 (highest priority)
- **Main Pages**: 0.9 (team, main sections)
- **Properties Index**: 0.8 (property listings page)
- **Available Properties**: 0.8 (boosted for availability)
- **Individual Properties**: 0.7 (standard properties)
- **Legal Pages**: 0.3 (privacy, terms)
- **Static Utilities**: 0.5 (other pages)

### Change Frequency

- **Homepage**: Weekly
- **Main Pages**: Monthly
- **Properties**: Weekly (index), Monthly (individual)
- **Legal Pages**: Yearly

### Generated Content

#### XML Sitemap Example

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://ashtongray.com/</loc>
    <lastmod>2025-01-07</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://ashtongray.com/properties/</loc>
    <lastmod>2025-01-07</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <!-- Property pages -->
  <url>
    <loc>https://ashtongray.com/properties/ag-178th-and-may/</loc>
    <lastmod>2025-01-07</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
</urlset>
```

#### Robots.txt

```
User-agent: *
Allow: /

# Sitemaps
Sitemap: https://ashtongray.com/sitemap.xml

# Block admin areas
Disallow: /admin/
Disallow: /_site/
Disallow: /cms/
# ... additional blocked paths

# Crawl delay (be respectful)
Crawl-delay: 1
```

## SEO Enhancer Features

### Properties Index Enhancement

Adds hidden SEO content to the dynamically-loaded properties page:

1. **Hidden HTML Content**: Search engine-readable property list
2. **Structured Data**: Complete ItemList schema with all properties
3. **Microdata**: Property-specific schema markup

### Hidden Content Example

```html
<!-- SEO: Hidden property list for search engines -->
<div style="display: none;" aria-hidden="true">
  <h2>Commercial Real Estate Properties</h2>
  <p>Explore our portfolio premium medical retail properties...</p>

  <article itemscope itemtype="https://schema.org/RealEstateListing">
    <h3 itemprop="name">AG 178th and May</h3>
    <span itemprop="address">17800 May Ave, Edmond, OK 73012</span>
    <span itemprop="floorSize">8,000 SF</span>
    <span itemprop="availability">Available</span>
    <p itemprop="description">Premium medical retail space...</p>
    <meta
      itemprop="url"
      content="https://ashtongray.com/properties/ag-178th-and-may/"
    />
    <a href="/properties/ag-178th-and-may/">View AG 178th and May</a>
  </article>
  <!-- Repeat for all properties -->
</div>
```

## Property Page SEO Features

Each property page includes:

### Meta Tags

- **Title**: Property name + "Commercial Real Estate | Ashton Gray Development"
- **Description**: Property description with location and company branding
- **Keywords**: Targeted commercial real estate terms
- **Canonical URL**: Prevents duplicate content issues

### Open Graph & Twitter Cards

- **Property-specific images**: Uses property's main image (1.webp)
- **Rich descriptions**: Optimized for social sharing
- **Proper dimensions**: 1200x630 for optimal display

### Structured Data

- **RealEstateListing Schema**: Complete property information
- **Organization Schema**: Company information and contact details
- **Breadcrumb Schema**: Navigation structure

### Semantic HTML

- **Article elements**: Property containers
- **Header/Section elements**: Proper content structure
- **Microdata attributes**: itemprop for property details
- **Schema.org integration**: itemscope and itemtype attributes

## SEO Benefits

### Search Engine Optimization

1. **Comprehensive Crawling**: Sitemap ensures all pages are discovered
2. **Priority Signals**: Search engines understand page importance
3. **Fresh Content**: Last modification dates keep content current
4. **Structured Data**: Rich snippets and enhanced search results

### AI Crawler Optimization

1. **JSON Sitemap**: Machine-readable site structure
2. **Detailed Metadata**: URL classification and content types
3. **Semantic HTML**: Clear content hierarchy and meaning
4. **Hidden Content**: Ensures AI can access dynamically-loaded content

### Social Media Optimization

1. **Rich Previews**: Enhanced sharing on all platforms
2. **Property Images**: Visual content for better engagement
3. **Optimized Descriptions**: Platform-specific content length

### Local SEO Enhancement

1. **Address Schema**: Proper location markup
2. **Business Information**: Consistent NAP (Name, Address, Phone)
3. **Property Locations**: Geographic relevance signals

## Monitoring & Maintenance

### Automatic Updates

- Sitemap regenerates with every property build
- SEO content updates when properties change
- Last modification dates stay current

### Manual Verification

Use these tools to verify SEO implementation:

1. **Google Search Console**: Submit sitemap and monitor indexing
2. **Rich Results Test**: Verify structured data
3. **Facebook Debugger**: Test Open Graph tags
4. **Twitter Card Validator**: Verify Twitter sharing

### Performance Monitoring

Track these metrics:

- **Search Console**: Impressions, clicks, position
- **Analytics**: Organic traffic, property page views
- **Social Metrics**: Sharing engagement, click-through rates

## Technical Implementation

### Data Sources

1. **Primary**: Sanity CMS via API
2. **Fallback**: Local properties.json file
3. **Discovery**: File system scanning for static pages

### Error Handling

- Graceful fallbacks for missing data
- Warning messages for debugging
- Continued operation despite individual failures

### Build Integration

- Runs after property builds complete
- Updates dependent content automatically
- Provides detailed logging and feedback

## Advanced Features

### Smart Prioritization

- Available properties get priority boost
- Recently updated content ranks higher
- Main business pages prioritized over utilities

### Content Classification

- Automatic URL type detection
- Structured categorization for analytics
- Optimized treatment per content type

### Future Enhancements

- **Multilingual Support**: Ready for internationalization
- **Video Sitemaps**: Support for property videos
- **Image Sitemaps**: Enhanced image discovery
- **News Sitemaps**: For blog/news content

This comprehensive SEO system ensures maximum visibility and crawlability for both traditional search engines and modern AI systems, providing a solid foundation for organic traffic growth and content discovery.
