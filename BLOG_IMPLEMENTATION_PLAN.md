# Blog Implementation Build Plan for Ashton Gray Website

**Status**: Phase 2 Complete ✅  
**Current Phase**: Phase 3 - Eleventy Templates (Ready to Start)  
**Target Launch**: Week 8 (Full Blog System)  
**Performance Target**: LCP < 1.5s, INP < 100ms, CLS < 0.05

---

## Architecture Integration Overview

### Current System Analysis

- **CMS**: Sanity CMS with workspace pattern (`cms/` folder)
- **Build System**: Eleventy SSG in workspace (`build/` folder)
- **Automation**: Root-level scripts in `automation/` folder
- **Build Flow**: Export JSON → Build Eleventy → Copy to root → Generate sitemap
- **Asset Management**: Hash-based caching with CMS asset ID tracking
- **Existing Schemas**: homepage, property, broker, headerSettings, footer, trackingScript

### Blog Integration Points

1. **CMS Schemas**: New blog schemas in `cms/schemas/` (post, author, category, blogSettings)
2. **Automation Scripts**: New blog export script in `automation/blog-export.js`
3. **Eleventy Templates**: New blog templates in `build/src/` (blog.njk, post.njk, category.njk, author.njk)
4. **Build Flow**: Extend existing build script to include blog export step
5. **Routing**: New routes: `/blog/`, `/blog/post/[slug]/`, `/blog/category/[slug]/`, `/blog/author/[slug]/`

---

## Phase 1: Foundation & Schemas (Week 1) ✓ STARTING NOW

### 1.1 Create Sanity CMS Blog Schemas

**Files to Create:**

- `cms/schemas/post.js` - Blog post schema with SEO fields
- `cms/schemas/author.js` - Author profile schema
- `cms/schemas/category.js` - Category taxonomy schema
- `cms/schemas/blogSettings.js` - Global blog settings singleton

**Schema Features:**

- ✅ Portable Text for rich content with custom blocks
- ✅ SEO optimization fields (title, description, focus keyword, featured snippet)
- ✅ Image optimization with alt text, captions, and WebP support
- ✅ Author attribution with expertise and bio
- ✅ Category taxonomy with color coding
- ✅ Reading time calculation (auto-derived from content)
- ✅ Related posts selection
- ✅ Featured post capability
- ✅ Draft/Published workflow with scheduling

### 1.2 Update Schema Index

**File to Modify:**

- `cms/schemas/index.js` - Add new blog schema imports

### 1.3 Update Sanity Desk Structure

**File to Create:**

- `cms/deskStructure.js` - Custom desk structure for blog management

**Features:**

- Blog settings singleton (like your current homepage singleton)
- Posts organized by status (Published, Drafts, Scheduled)
- Authors section
- Categories section

### 1.4 Test CMS Setup

**Tasks:**

- Start Sanity Studio: `npm run dev:cms`
- Create test author profile
- Create 2-3 test categories
- Create 1-2 draft blog posts
- Verify all fields render correctly

---

## Phase 2: Data Export & Build Integration (Week 2) ✅ COMPLETE

### 2.1 Create Blog Export Script ✅

**File Created:**

- `automation/blog-export.js` (574 lines)

**Features Implemented:**

- ✅ GROQ queries for posts, authors, categories, settings
- ✅ Export to JSON files in `build/src/_data/`
- ✅ Hash-based change detection (CMS asset ID tracking)
- ✅ Image asset download with optimization
  - Blog post featured images (1200px width, WebP format)
  - Inline content images (1000px width, WebP format)
  - Author profile images (400x400px, cropped, WebP format)
  - Blog settings OG image (1200x630px, WebP format)
- ✅ Author image processing with hotspot cropping
- ✅ Category data export with color codes
- ✅ Blog settings export with all configurations
- ✅ Word count calculation from Portable Text
- ✅ Reading time estimation (200 words/min)
- ✅ Date formatting (ISO and localized)
- ✅ Blog statistics generation

**JSON Outputs Created:**

- `build/src/_data/blog-posts.json` - All published posts with enhanced metadata
- `build/src/_data/blog-authors.json` - Author profiles with images
- `build/src/_data/blog-categories.json` - Category taxonomy
- `build/src/_data/blog-settings.json` - Global blog configuration
- `build/src/_data/blog-stats.json` - Blog analytics and statistics
- `.blog-hashes.json` - Asset change tracking (root level)

**Asset Management:**

- Downloads only changed assets (CMS asset ID comparison)
- Generates optimized WebP images for all blog content
- Stores images in organized directories:
  - `build/src/sanity-images/blog/` - Post images
  - `build/src/sanity-images/authors/` - Author images
- Preserves local paths for Eleventy template use

### 2.2 Update Build Scripts ✅

**Files Modified:**

- `package.json` - Updated build scripts with blog export
- `automation/sitemap-generator.js` - Added blog URL generation

**New Build Flow:**

```
export-properties-json →
export-pin-only-properties-json →
export-header →
blog-export → ✅ (NEW)
sanity-export →
build-properties →
eleventy build →
copy-built-files →
sitemap-generator → (enhanced with blog URLs)
cms build
```

**New Package Scripts:**

- `npm run build:blog` - Run blog export independently
- Enhanced `npm run build` - Includes blog export
- Enhanced `npm run build:local` - Includes blog export
- Enhanced `npm run build:fast` - Includes blog export

### 2.3 Enhanced Sitemap Generator ✅

**Updates to sitemap-generator.js:**

- ✅ Added blog URL priorities and change frequencies
- ✅ New `getBlogData()` function to load blog JSON files
- ✅ New `scanBlogPages()` function to process:
  - Blog index page (/blog/)
  - Individual blog posts (/blog/post/[slug]/)
  - Category archives (/blog/category/[slug]/)
  - Author archives (/blog/author/[slug]/)
- ✅ Dynamic priority based on post attributes:
  - Pillar content: 0.85 priority
  - Featured posts: 0.80 priority
  - Regular posts: 0.70 priority
  - Categories: 0.60 priority
  - Authors: 0.50 priority
- ✅ Enhanced URL classification for blog types
- ✅ Proper lastmod dates from post publish/update times

**Sitemap Enhancements:**

- Blog index with weekly change frequency
- Post-specific priorities for better SEO
- Category and author page inclusion
- Integrated with existing property and static page logic

### 2.4 Create Blog Asset Directories ✅

**Directories Created:**

- `build/src/sanity-images/blog/` - Blog post images (with .gitkeep)
- `build/src/sanity-images/authors/` - Author profile images (with .gitkeep)
- `blog/` - Root blog directory for final output (with .gitkeep)
- `blog/post/` - Individual post pages
- `blog/category/` - Category archive pages
- `blog/author/` - Author archive pages

**Directory Structure:**

```
website2.0/
├── blog/
│   ├── .gitkeep
│   ├── post/         (generated blog post pages)
│   ├── category/     (generated category archives)
│   └── author/       (generated author archives)
└── build/
    └── src/
        └── sanity-images/
            ├── blog/     (post featured & inline images)
            │   └── .gitkeep
            └── authors/  (author profile images)
                └── .gitkeep
```

---

## Phase 3: Eleventy Templates (Week 3-4) 🔄 READY TO START

### 2.1 Create Blog Export Script

**File to Create:**

- `automation/blog-export.js`

**Features:**

- GROQ queries for posts, authors, categories, settings
- Export to JSON files in `build/src/_data/`
- Hash-based change detection (like `build-properties.js`)
- Image asset download with CMS asset ID tracking
- Author image processing
- Category data export

**JSON Outputs:**

- `build/src/_data/blog-posts.json`
- `build/src/_data/blog-authors.json`
- `build/src/_data/blog-categories.json`
- `build/src/_data/blog-settings.json`

### 2.2 Update Build Scripts

**Files to Modify:**

- `package.json` - Add blog export to build script
- `automation/sitemap-generator.js` - Add blog URLs to sitemap

**New Build Flow:**

```
export-properties-json →
export-pin-only-properties-json →
export-header →
export-blog → (NEW)
sanity-export →
build-properties →
eleventy build →
copy-built-files →
sitemap-generator
```

### 2.3 Create Blog Asset Directories

**Directories to Create:**

- `build/src/sanity-images/blog/` - Blog post images
- `build/src/sanity-images/authors/` - Author profile images
- `blog/` - Root blog directory for final output
- `blog/post/` - Individual post pages
- `blog/category/` - Category archive pages
- `blog/author/` - Author archive pages

---

## Phase 3: Eleventy Templates (Week 3-4)

### 3.1 Create Blog Index Template

**File to Create:**

- `build/src/blog.njk`

**Features:**

- Hero section with featured post
- Post grid with pagination (12 posts per page)
- Category filter sidebar
- Search functionality (client-side)
- Newsletter signup CTA
- Performance optimized images (lazy loading, WebP)

### 3.2 Create Single Post Template

**File to Create:**

- `build/src/post.njk`

**Features:**

- Full article content rendering
- Author bio card
- Table of contents (auto-generated from H2/H3)
- Reading progress indicator
- Related posts section (3 posts)
- Social sharing buttons
- Structured data (Article schema)
- In-content CTAs (newsletter, gated content)
- Previous/Next navigation

### 3.3 Create Category Archive Template

**File to Create:**

- `build/src/category.njk`

**Features:**

- Category description header
- Filtered post grid
- Category-specific CTAs
- Breadcrumb navigation

### 3.4 Create Author Archive Template

**File to Create:**

- `build/src/author.njk`

**Features:**

- Author profile header (bio, expertise, image)
- Author's post grid
- Contact/LinkedIn integration
- Expertise badges

### 3.5 Update Eleventy Configuration

**File to Modify:**

- `build/.eleventy.js`

**Updates:**

- Add blog collections
- Add portable text filters for content rendering
- Add date formatting filters
- Add reading time calculation
- Add excerpt generation
- Add pagination configuration

---

## Phase 4: Styling & Components (Week 4-5)

### 4.1 Create Blog CSS

**Files to Create:**

- `css/blog-index.css` - Blog listing page styles
- `css/blog-post.css` - Single post styles
- `css/blog-components.css` - Reusable blog components
- `css/blog-typography.css` - Article typography system
- `css/blog-code-blocks.css` - Code syntax highlighting

**Design System:**

- Typography scale for readability
- Responsive grid layout
- Card components for post previews
- Author card component
- Category badge component
- Related posts section
- Newsletter signup form
- CTA components

### 4.2 Create Blog JavaScript

**Files to Create:**

- `js/blog-search.js` - Client-side search functionality
- `js/blog-reading-progress.js` - Reading progress indicator
- `js/blog-toc.js` - Table of contents auto-generation
- `js/blog-share.js` - Social sharing functionality
- `js/blog-lazy-load.js` - Image lazy loading optimization

### 4.3 Update Header Navigation

**File to Modify:**

- `cms/schemas/headerSettings.js` - Add blog menu item
- Update header export to include blog link

---

## Phase 5: SEO & Performance Optimization (Week 6)

### 5.1 Implement On-Page SEO

**Features:**

- Dynamic meta tags (title, description)
- Open Graph tags
- Twitter Cards
- Canonical URLs
- Structured data (Article, BreadcrumbList, Person schemas)
- XML sitemap inclusion
- robots.txt updates

### 5.2 Performance Optimizations

**Tasks:**

- Image optimization (WebP conversion, responsive images)
- Critical CSS inlining
- JavaScript code splitting
- Preload key resources
- Lazy loading for below-fold content
- Font optimization
- Minification of CSS/JS

### 5.3 Core Web Vitals Testing

**Metrics to Achieve:**

- LCP < 1.5s (image optimization, server response)
- INP < 100ms (JavaScript optimization)
- CLS < 0.05 (image dimensions, font loading)

---

## Phase 6: Lead Generation Integration (Week 6-7)

### 6.1 Newsletter Signup Component

**Features:**

- Inline newsletter forms in posts
- Popup newsletter modal (exit intent)
- Email validation
- Integration with email service provider (Mailchimp/ConvertKit)

### 6.2 Gated Content System

**Features:**

- Downloadable resources (white papers, guides)
- Lead capture forms
- Thank you pages
- Email delivery automation

### 6.3 CTA Components

**Types:**

- Consultation booking
- Property alerts signup
- Case study downloads
- ROI calculator links
- Contact form links

---

## Phase 7: Content Migration & Launch Prep (Week 7-8)

### 7.1 Create Initial Content

**Pillar Content (Week 7):**

1. "The Complete Guide to Medical Retail Development in 2025" (5,000 words)
2. "Healthcare Real Estate Investment: Why Medical Retail Outperforms Traditional CRE" (4,500 words)

**Supporting Content (Week 8):**

1. Case study: Recent successful project
2. Market report: Current trends
3. How-to guide: Development process overview
4. FAQ post: Common questions answered

### 7.2 SEO Setup

**Tasks:**

- Google Search Console setup
- Google Analytics 4 integration
- Schema markup validation
- Sitemap submission
- Robots.txt configuration
- Internal linking strategy implementation

### 7.3 Pre-Launch Testing

**Checklist:**

- ✅ All pages render correctly
- ✅ Images load and display properly
- ✅ Links work (internal and external)
- ✅ Forms submit successfully
- ✅ Mobile responsive design
- ✅ Cross-browser testing (Chrome, Firefox, Safari, Edge)
- ✅ Core Web Vitals meet targets
- ✅ SEO meta tags correct
- ✅ Structured data validates
- ✅ 404 page works

### 7.4 Launch

**Deployment:**

- Deploy to production
- Submit sitemap to search engines
- Announce blog launch (social media, email)
- Monitor analytics and performance

---

## Phase 8: Post-Launch Optimization (Week 9+)

### 8.1 Analytics Setup

**Metrics to Track:**

- Page views and unique visitors
- Bounce rate and time on page
- Conversion rates (newsletter, downloads, contacts)
- Core Web Vitals (field data)
- Search rankings for target keywords

### 8.2 Content Strategy Execution

**Ongoing:**

- Publish 2 pillar articles + 4 spoke articles monthly
- Update existing content quarterly
- Monitor keyword rankings
- Build internal linking structure
- Promote content on social channels

### 8.3 Performance Monitoring

**Tools:**

- Google Search Console (search performance)
- Google Analytics 4 (user behavior)
- PageSpeed Insights (Core Web Vitals)
- Lighthouse CI (automated testing)

---

## Technical Specifications

### URL Structure

- Blog index: `/blog/`
- Single post: `/blog/post/[slug]/`
- Category archive: `/blog/category/[slug]/`
- Author archive: `/blog/author/[slug]/`
- Pagination: `/blog/page/[n]/`

### Image Specifications

- Hero images: 1200x630px (WebP + JPEG fallback)
- Thumbnail images: 600x400px (WebP + JPEG fallback)
- Author images: 200x200px (WebP + JPEG fallback)
- Inline images: Responsive with srcset

### Content Guidelines

- Pillar posts: 3,500-5,000 words
- Spoke posts: 1,500-2,500 words
- Target reading time: 8-15 minutes
- Images: 1 every 300-500 words
- Internal links: 3-5 per post
- External links: 2-3 authoritative sources

### SEO Targets (6 Months)

- Domain Authority: +10 points
- Organic traffic: +150% increase
- Keyword rankings: 15+ first-page rankings
- Backlinks: +50 quality backlinks
- Conversion rate: 20%+ (newsletter signups)

---

## Dependencies & Prerequisites

### Required NPM Packages (Already Installed)

- ✅ @sanity/client - Sanity API client
- ✅ @11ty/eleventy - Static site generator
- ✅ nunjucks - Templating engine
- ✅ dotenv - Environment variables

### Additional Packages Needed

- `@portabletext/to-html` - Convert Sanity Portable Text to HTML
- `eleventy-plugin-reading-time` - Calculate reading time
- `markdown-it` - Enhanced markdown rendering (if needed)

### Environment Variables Required

- ✅ SANITY_PROJECT_ID - Already configured
- ✅ SANITY_DATASET - Already configured
- ⬜ SANITY_API_TOKEN - May need read token for draft content

---

## Risk Mitigation

### Performance Risks

- **Risk**: Blog images slow down page load
- **Mitigation**: Aggressive image optimization, lazy loading, WebP format, CDN delivery

### Content Risks

- **Risk**: Low-quality content hurts SEO
- **Mitigation**: Editorial calendar, content checklist, expert review process

### Technical Risks

- **Risk**: Build times increase with more posts
- **Mitigation**: Incremental builds, caching, efficient GROQ queries

### SEO Risks

- **Risk**: Cannibalization with existing pages
- **Mitigation**: Keyword mapping, clear content differentiation, internal linking strategy

---

## Success Metrics

### Technical Metrics (Week 8)

- ✅ Core Web Vitals: LCP < 1.5s, INP < 100ms, CLS < 0.05
- ✅ Lighthouse Score: 95+ on all metrics
- ✅ Build time: < 2 minutes for full blog build
- ✅ Zero broken links or 404s

### Content Metrics (Month 3)

- 📊 20 published posts (4 pillar + 16 spoke)
- 📊 500+ organic sessions per month
- 📊 5+ keywords in top 20 rankings
- 📊 15%+ newsletter signup conversion

### Business Metrics (Month 6)

- 💰 50+ qualified leads from blog
- 💰 10% increase in consultation bookings
- 💰 2-3 high-value backlinks per month
- 💰 ROI: 3:1 (revenue from blog leads vs. content investment)

---

## Next Steps: Phase 1 Execution

**Starting Now:**

1. Create blog schemas in `cms/schemas/`
2. Update schema index
3. Configure desk structure
4. Test in Sanity Studio
5. Create first test content

**Estimated Time**: 3-4 hours
**Deliverable**: Fully functional blog CMS ready for content entry
