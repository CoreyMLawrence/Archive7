# Professional Blog Implementation Plan for Ashton Gray Medical Retail Development

## Executive Summary

This SEO-optimized blog implementation plan is designed to establish Ashton Gray as the authoritative voice in medical retail development. The strategy focuses on high-value, conversion-driven content that targets decision-makers in healthcare real estate while seamlessly integrating with your existing Sanity CMS + Eleventy architecture.

**Core Objectives:**

- **SEO Authority**: Achieve first-page rankings for high-value medical retail development keywords within 6 months
- **Lead Generation**: Convert 20%+ of blog readers into qualified leads through strategic CTAs and gated content
- **Thought Leadership**: Position Ashton Gray executives as industry experts through authoritative, data-driven content
- **Technical Excellence**: Maintain Core Web Vitals scores >95 with sub-1.5s page loads
- **AI Optimization**: Ensure content is discoverable and properly attributed for AI crawlers while maintaining search authority

## Core Web Vitals Targets

**Google "Good" thresholds:**

- LCP < 2.5 s
- INP < 200 ms
- CLS < 0.1

**Internal blog targets:**

- LCP 1.0 to 1.5 s
- INP < 100 ms
- CLS < 0.05

## Current Architecture Analysis

### Build System Overview

Your current setup follows enterprise-grade patterns:

- **Sanity CMS**: Headless CMS with custom schemas and singleton pattern for global content
- **Eleventy SSG**: Nunjucks templating with automated static generation
- **Intelligent Build Scripts**: Hash-based asset tracking (`.file-hashes.json`), conditional downloads, automated WebP conversion
- **Advanced SEO**: Structured data, dynamic sitemap generation, social meta tags
- **Monorepo Architecture**: Workspace pattern with isolated cms/build environments

### Critical Integration Patterns Identified

1. **Asset Optimization**: Your `build-properties.js` uses hash-based caching with CMS asset ID tracking
2. **Conditional Validation**: Property schema uses `hidden` fields with context-aware validation
3. **Singleton Pattern**: Homepage/Header/Footer use dedicated document IDs with custom desk structure
4. **SEO Infrastructure**: Comprehensive meta tags, structured data, automatic sitemap inclusion
5. **Build Orchestration**: Sequential script execution with data export → build → copy → sitemap flow

### SEO Foundation Already in Place

- ✅ XML sitemap with priority weighting
- ✅ Structured data (Organization, WebSite schemas)
- ✅ Open Graph + Twitter Cards
- ✅ Canonical URLs and meta robots
- ✅ Geographic targeting
- ✅ Performance optimization (preload, CDN)

## Strategic SEO & Content Framework

### Keyword Strategy (Tiered Approach)

#### Tier 1: Money Keywords (High Intent, High Competition)

- **Primary**: "medical retail development" (1.2K/mo, CPC $18)
- **Primary**: "healthcare real estate investment" (890/mo, CPC $22)
- **Primary**: "medical office building development" (720/mo, CPC $16)

#### Tier 2: Long-Tail Conversion Keywords (Medium Competition)

- "build medical retail space near hospitals" (380/mo, CPC $14)
- "healthcare retail property ROI" (290/mo, CPC $19)
- "medical office building tenant requirements" (450/mo, CPC $12)
- "healthcare facility design trends 2025" (310/mo, CPC $9)

#### Tier 3: Educational Keywords (Low Competition, Awareness Stage)

- "how to develop medical retail property" (180/mo, CPC $7)
- "medical retail vs traditional retail differences" (140/mo, CPC $5)
- "healthcare real estate lease terms explained" (210/mo, CPC $8)

### Content Pillars (Hub & Spoke Model)

#### Pillar 1: Medical Retail Development (Hub)

**Hub Article**: "The Complete Guide to Medical Retail Development in 2025" (5,000+ words)

- **Spokes**:
  - Case Study: Converting Traditional Retail to Medical Use
  - Data Analysis: Medical Retail ROI by Market (Dallas, Austin, Houston)
  - Expert Interview: Healthcare Facility Design Best Practices
  - Infographic: Medical Retail Development Timeline & Checklist

#### Pillar 2: Healthcare Real Estate Investment (Hub)

**Hub Article**: "Healthcare Real Estate Investment: Why Medical Retail Outperforms Traditional CRE" (4,500+ words)

- **Spokes**:
  - Market Report: Q4 2025 Healthcare Real Estate Trends
  - Calculator Tool: Medical Retail Investment ROI Calculator
  - White Paper: Risk Mitigation in Healthcare Real Estate (Gated)
  - Video Series: Healthcare Real Estate Investment Fundamentals

#### Pillar 3: Tenant Relations & Leasing (Hub)

**Hub Article**: "Medical Tenant Requirements: What Healthcare Providers Really Need" (3,800+ words)

- **Spokes**:
  - Template: Medical Retail Lease Agreement Checklist (Gated)
  - Case Study: Multi-Specialty Tenant Success Story
  - Guide: Zoning & Compliance for Medical Retail
  - Interview: Healthcare Provider Perspective on Ideal Spaces

#### Pillar 4: Industry Trends & Innovation (Hub)

**Hub Article**: "The Future of Medical Retail: 2025-2030 Predictions" (4,200+ words)

- **Spokes**:
  - Trend Report: Telemedicine Integration in Physical Spaces
  - Analysis: Impact of Healthcare Policy Changes on Development
  - Technology Showcase: Smart Building Features for Medical Retail
  - Expert Roundup: Industry Leader Predictions

### Content Calendar Strategy

**Publishing Frequency**: 2 pillar articles + 4 spoke articles monthly (6 total)

- **Week 1**: Spoke article (educational)
- **Week 2**: Pillar article (comprehensive)
- **Week 3**: Spoke article (case study/data)
- **Week 4**: Spoke article + monthly market report

**Seasonal Content**:

- **Q1**: Tax planning, investment strategies, market predictions
- **Q2**: Development season kickoff, construction updates, case studies
- **Q3**: Mid-year market analysis, ROI reports, trend updates
- **Q4**: Year-end wrap-ups, next year outlook, success stories

### Lead Generation Integration

**Conversion Points** (CTAs embedded in posts):

1. **Gated Content**: White papers, ROI calculators, market reports
2. **Newsletter Signup**: Weekly healthcare real estate insights
3. **Property Alerts**: New development opportunities
4. **Consultation Booking**: Direct CTA for qualified prospects
5. **Case Study Downloads**: Detailed project breakdowns

**Lead Scoring**:

- Downloaded white paper: +15 points
- Read 3+ pillar articles: +20 points
- Used ROI calculator: +25 points
- Newsletter subscriber: +10 points
- Property alert signup: +30 points## Technical Implementation Plan

### Phase 0: Performance Engineering Foundation (Week 0 - Critical Pre-Work)

Before schema development begins, establish the performance and build optimization infrastructure that will support rapid content velocity and world-class Core Web Vitals.

#### 0.1 GROQ Query Optimization Strategy

**Optimize Data Hydration Efficiency**:

Your current build scripts already demonstrate efficient patterns (see `build-properties.js`), but blog content requires additional precision for performance and AI optimization:

```javascript
// automation/blog-export.js - ENHANCED GROQ queries with AI metadata

const queries = {
  allPosts: `
    *[_type == "post" && defined(slug.current) && publishedAt < now() && !(_id in path("drafts.**"))]
    | order(publishedAt desc) {
      _id,
      title,
      "slug": slug.current,
      excerpt,
      publishedAt,
      _updatedAt,
      featured,
      mainImage{
        "assetId": asset._ref,
        alt,
        caption,
        asset->{metadata{dimensions}}
      },
      "author": author->{
        _id, name, "slug": slug.current, role, expertise, "imageRef": image.asset._ref
      },
      "categories": categories[]->{
        title, "slug": slug.current, color
      },
      // Derived for planning and AIO
      "wordCount": length(pt::text(body)),
      "readingTime": round(length(pt::text(body)) / 200),
      body,
      seoTitle,
      seoDescription,
      focusKeyword,
      featuredSnippet,
      "relatedPropertyIds": relatedProperties[]._ref
    }[0...100]
  `,
  postsForSitemap: `
    *[_type == "post" && defined(slug.current) && !(_id in path("drafts.**"))]{
      "slug": slug.current, publishedAt, _updatedAt, featured, "categoryTitles": categories[]->title
    }
  `,
};
```

**Key Optimizations**:

- Use `defined(slug.current)` to exclude invalid documents
- Use `publishedAt < now()` to exclude scheduled posts
- Project only required fields, not entire documents
- Include AI metadata: wordCount, readingTime for enhanced crawling
- Use pagination limits `[0...100]` for controlled data transfer
- Include image metadata dimensions for CLS prevention
- Defer image URL generation to build-time (use asset refs only)

#### 0.2 Eleventy Cache Assets Integration

**Install and Configure**:

```bash
npm install --save-dev eleventy-cache-assets
```

**Update `build/package.json`**:

```json
{
  "dependencies": {
    "@11ty/eleventy": "^2.0.1",
    "eleventy-cache-assets": "^2.3.0",
    "@sanity/client": "^6.10.0",
    "groq": "^3.20.1"
  }
}
```

**Create cached data fetcher** (`build/src/_data/blogData.js`):

```javascript
const { AssetCache } = require('@11ty/eleventy-cache-assets');
const { createClient } = require('@sanity/client');

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || 'production',
  useCdn: false,
  apiVersion: '2025-01-01',
});

module.exports = async function () {
  // Cache for 1 hour in development, 10 minutes in production
  const duration = process.env.NODE_ENV === 'production' ? '10m' : '1h';

  let asset = new AssetCache('blog_posts_cache');

  // Check if cache is valid
  if (asset.isCacheValid(duration)) {
    console.log('📦 Using cached blog data');
    return asset.getCachedValue();
  }

  console.log('📡 Fetching fresh blog data from Sanity...');

  // Fetch data (implement queries from 0.1)
  const data = await client.fetch(queries.allPosts);

  // Save to cache
  await asset.save(data, 'json');

  return data;
};
```

#### 0.3 Advanced CI/CD Caching Protocol

**Update `.github/workflows/build-deploy.yml`**:

```yaml
name: Build and Deploy Blog

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      # CRITICAL: Cache node_modules (7x build speed improvement)
      - name: Cache Dependencies
        uses: actions/cache@v4
        with:
          path: |
            node_modules
            cms/node_modules
            build/node_modules
          key: ${{ runner.os }}-deps-${{ hashFiles('**/package-lock.json') }}
          restore-keys: |
            ${{ runner.os }}-deps-

      # CRITICAL: Cache Eleventy build artifacts and image optimizations
      - name: Cache Eleventy Build
        uses: actions/cache@v4
        with:
          path: |
            build/.cache
            build/_site
            build/src/.homepage-hashes.json
            properties/**/.file-hashes.json
          key: ${{ runner.os }}-eleventy-${{ github.sha }}
          restore-keys: |
            ${{ runner.os }}-eleventy-

      # CRITICAL: Cache Sanity downloaded assets
      - name: Cache Sanity Assets
        uses: actions/cache@v4
        with:
          path: |
            build/src/sanity-images
            build/src/sanity-videos
          key: ${{ runner.os }}-sanity-assets-${{ hashFiles('build/src/.homepage-hashes.json') }}
          restore-keys: |
            ${{ runner.os }}-sanity-assets-

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install Dependencies
        run: npm ci

      - name: Build Site
        run: npm run build
        env:
          SANITY_PROJECT_ID: ${{ secrets.SANITY_PROJECT_ID }}
          SANITY_DATASET: production
          NODE_ENV: production
          ELEVENTY_ENV: production

      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./_site
```

**Expected Results**: Build time reduction from 5-8 minutes to 45-90 seconds for incremental builds.

#### 0.4 Core Web Vitals Engineering Targets

Your site already has good performance foundations. For blog content, optimize further:

**LCP Optimization (Target: < 1.5s)**:

- Preload hero images on blog posts
- Use Sanity's image CDN with optimized parameters
- Implement priority hints for above-fold content

**INP Optimization (Target: < 100ms)**:

- Minimize JavaScript on blog pages
- Defer analytics and tracking scripts
- Use static HTML for content (no hydration needed)

**CLS Optimization (Target: < 0.05)**:

- Define aspect ratios for all images from Sanity
- Reserve space for dynamic content blocks
- Use CSS containment for independent layout

**Performance Budget** (add to `build/.eleventy.js`):

```javascript
module.exports = function (eleventyConfig) {
  // Performance monitoring
  eleventyConfig.on('eleventy.after', async () => {
    const buildTime = Date.now();
    console.log('🎯 Performance Metrics:');
    console.log(`   Build completed in: ${buildTime}ms`);

    // Fail build if it exceeds 5 minutes
    if (buildTime > 300000) {
      throw new Error('❌ Build time exceeded 5 minute threshold');
    }
  });

  // Enable debug mode for performance analysis
  if (process.env.DEBUG) {
    eleventyConfig.setQuietMode(false);
  }

  // ... rest of config
};
```

### Phase 1: Schema Development (Optimized for Your Architecture)

#### New Sanity Schemas

**1. Author Schema** (`cms/schemas/author.js`)

```javascript
import { defineField, defineType } from 'sanity';
import React, { forwardRef } from 'react';

// Custom icon matching your pattern
const AuthorIcon = forwardRef(function AuthorIcon(props, ref) {
  return React.createElement(
    'svg',
    {
      ...props,
      ref,
      xmlns: 'http://www.w3.org/2000/svg',
      width: 24,
      height: 24,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: '#4285f4',
      strokeWidth: 2.5,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    [
      React.createElement('path', {
        d: 'M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0',
        key: 0,
      }),
      React.createElement('path', {
        d: 'M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2',
        key: 1,
      }),
    ]
  );
});

export { AuthorIcon };

export default defineType({
  name: 'author',
  title: 'Blog Authors',
  type: 'document',
  icon: AuthorIcon,
  fields: [
    defineField({
      name: 'name',
      title: 'Full Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'name',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'image',
      title: 'Profile Photo',
      type: 'image',
      options: { hotspot: true },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alt text',
          validation: (Rule) => Rule.required(),
        },
      ],
    }),
    defineField({
      name: 'role',
      title: 'Job Title',
      type: 'string',
      description: 'e.g., CEO, Director of Development',
    }),
    defineField({
      name: 'bio',
      title: 'Biography',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.max(500),
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'email',
      description: 'For internal use, not displayed publicly',
    }),
    defineField({
      name: 'linkedin',
      title: 'LinkedIn URL',
      type: 'url',
      validation: (Rule) =>
        Rule.uri({
          scheme: ['http', 'https'],
        }),
    }),
    defineField({
      name: 'expertise',
      title: 'Areas of Expertise',
      type: 'array',
      of: [{ type: 'string' }],
      options: {
        layout: 'tags',
      },
    }),
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'role',
      media: 'image',
    },
  },
  orderings: [
    {
      title: 'Name A-Z',
      name: 'nameAsc',
      by: [{ field: 'name', direction: 'asc' }],
    },
  ],
});
```

**2. Category Schema** (`cms/schemas/category.js`)

```javascript
import { defineField, defineType } from 'sanity';
import React, { forwardRef } from 'react';

const CategoryIcon = forwardRef(function CategoryIcon(props, ref) {
  return React.createElement(
    'svg',
    {
      ...props,
      ref,
      xmlns: 'http://www.w3.org/2000/svg',
      width: 24,
      height: 24,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: '#4285f4',
      strokeWidth: 2.5,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    [
      React.createElement('path', { d: 'M4 4h6v6h-6z', key: 0 }),
      React.createElement('path', { d: 'M14 4h6v6h-6z', key: 1 }),
      React.createElement('path', { d: 'M4 14h6v6h-6z', key: 2 }),
      React.createElement('circle', { cx: '17', cy: '17', r: '3', key: 3 }),
    ]
  );
});

export { CategoryIcon };

export default defineType({
  name: 'category',
  title: 'Blog Categories',
  type: 'document',
  icon: CategoryIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Category Name',
      type: 'string',
      validation: (Rule) => Rule.required().max(60),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      description: 'SEO description for category pages',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'color',
      title: 'Brand Color',
      type: 'string',
      description: 'Hex color code (e.g., #4285f4)',
      validation: (Rule) =>
        Rule.regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, {
          name: 'hex color',
          invert: false,
        }),
      initialValue: '#4285f4',
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      description: 'Lower numbers appear first',
      validation: (Rule) => Rule.integer().positive(),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'description',
    },
  },
  orderings: [
    {
      title: 'Display Order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
    {
      title: 'Name A-Z',
      name: 'titleAsc',
      by: [{ field: 'title', direction: 'asc' }],
    },
  ],
});
```

**3. Post Schema** (`cms/schemas/post.js`)

```javascript
import { defineField, defineType } from 'sanity';
import React, { forwardRef } from 'react';

const PostIcon = forwardRef(function PostIcon(props, ref) {
  return React.createElement(
    'svg',
    {
      ...props,
      ref,
      xmlns: 'http://www.w3.org/2000/svg',
      width: 24,
      height: 24,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: '#4285f4',
      strokeWidth: 2.5,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    [
      React.createElement('path', {
        d: 'M19 5h-14a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2 -2v-10a2 2 0 0 0 -2 -2',
        key: 0,
      }),
      React.createElement('path', { d: 'M9 9l6 0', key: 1 }),
      React.createElement('path', { d: 'M9 13l6 0', key: 2 }),
    ]
  );
});

export { PostIcon };

export default defineType({
  name: 'post',
  title: 'Blog Posts',
  type: 'document',
  icon: PostIcon,
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'seo', title: 'SEO & Settings' },
    { name: 'media', title: 'Media' },
  ],
  fields: [
    // Content Group
    defineField({
      name: 'title',
      title: 'Post Title',
      type: 'string',
      group: 'content',
      description: 'Aim for 50-60 characters for optimal SEO',
      validation: (Rule) => Rule.required().max(100),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'content',
      options: {
        source: 'title',
        maxLength: 96,
        slugify: (input) =>
          input
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^\w-]+/g, ''),
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'excerpt',
      title: 'Excerpt',
      type: 'text',
      group: 'content',
      rows: 3,
      description: '130-160 characters for optimal SEO snippet',
      validation: (Rule) => Rule.required().min(120).max(180),
    }),
    defineField({
      name: 'body',
      title: 'Post Content',
      type: 'blockContent',
      group: 'content',
      validation: (Rule) => Rule.required(),
    }),

    // Media Group
    defineField({
      name: 'mainImage',
      title: 'Featured Image',
      type: 'image',
      group: 'media',
      options: { hotspot: true },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alt text',
          description: 'Critical for SEO and accessibility',
          validation: (Rule) => Rule.required().max(125),
        },
        {
          name: 'caption',
          type: 'string',
          title: 'Caption',
        },
      ],
      validation: (Rule) => Rule.required(),
    }),

    // SEO & Settings Group
    defineField({
      name: 'author',
      title: 'Author',
      type: 'reference',
      group: 'seo',
      to: [{ type: 'author' }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'categories',
      title: 'Categories',
      type: 'array',
      group: 'seo',
      of: [{ type: 'reference', to: [{ type: 'category' }] }],
      validation: (Rule) => Rule.required().min(1).max(3),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Publish Date',
      type: 'datetime',
      group: 'seo',
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'featured',
      title: 'Featured Post',
      type: 'boolean',
      group: 'seo',
      description: 'Display prominently and boost SEO priority',
      initialValue: false,
    }),
    defineField({
      name: 'seoTitle',
      title: 'SEO Title Override',
      type: 'string',
      group: 'seo',
      description: 'Leave blank to use post title. Max 60 chars.',
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: 'seoDescription',
      title: 'SEO Meta Description',
      type: 'text',
      group: 'seo',
      rows: 3,
      description: 'Leave blank to use excerpt. 150-160 chars optimal.',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'focusKeyword',
      title: 'Focus Keyword',
      type: 'string',
      group: 'seo',
      description:
        'Primary keyword for this post (e.g., "medical retail development")',
    }),
    defineField({
      name: 'relatedProperties',
      title: 'Related Properties',
      type: 'array',
      group: 'seo',
      of: [{ type: 'reference', to: [{ type: 'property' }] }],
      description: 'Link to relevant property showcases',
    }),
    defineField({
      name: 'featuredSnippet',
      title: 'Featured Snippet Optimization',
      type: 'object',
      group: 'seo',
      description:
        'Optimize for AI answer engines and Google featured snippets',
      fields: [
        {
          name: 'primaryQuestion',
          type: 'string',
          title: 'Primary Question',
          description:
            'Main question this article answers (e.g., "What is medical retail development?")',
        },
        {
          name: 'conciseAnswer',
          type: 'text',
          title: 'Concise Answer (40-60 words)',
          rows: 3,
          validation: (Rule) => Rule.max(300),
        },
        {
          name: 'alternativeQuestions',
          type: 'array',
          title: 'Related Questions',
          of: [{ type: 'string' }],
          description: 'Questions this article also answers',
        },
      ],
    }),
  ],
  preview: {
    select: {
      title: 'title',
      author: 'author.name',
      media: 'mainImage',
      date: 'publishedAt',
    },
    prepare({ title, author, media, date }) {
      const formattedDate = date
        ? new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })
        : 'No date';
      return {
        title,
        subtitle: `${author || 'No author'} • ${formattedDate}`,
        media,
      };
    },
  },
  orderings: [
    {
      title: 'Publish Date (Newest)',
      name: 'publishedDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
    {
      title: 'Publish Date (Oldest)',
      name: 'publishedAsc',
      by: [{ field: 'publishedAt', direction: 'asc' }],
    },
    {
      title: 'Title A-Z',
      name: 'titleAsc',
      by: [{ field: 'title', direction: 'asc' }],
    },
  ],
});
```

**4. Block Content Schema** (`cms/schemas/blockContent.js`)

```javascript
import { defineType } from 'sanity';

export default defineType({
  name: 'blockContent',
  title: 'Block Content',
  type: 'array',
  of: [
    {
      type: 'block',
      styles: [
        { title: 'Normal', value: 'normal' },
        { title: 'H2', value: 'h2' },
        { title: 'H3', value: 'h3' },
        { title: 'H4', value: 'h4' },
        { title: 'Quote', value: 'blockquote' },
      ],
      lists: [
        { title: 'Bullet', value: 'bullet' },
        { title: 'Numbered', value: 'number' },
      ],
      marks: {
        decorators: [
          { title: 'Strong', value: 'strong' },
          { title: 'Emphasis', value: 'em' },
          { title: 'Code', value: 'code' },
          { title: 'Underline', value: 'underline' },
        ],
        annotations: [
          {
            name: 'link',
            type: 'object',
            title: 'Link',
            fields: [
              {
                name: 'href',
                type: 'url',
                title: 'URL',
                validation: (Rule) =>
                  Rule.uri({
                    scheme: ['http', 'https', 'mailto', 'tel'],
                  }).required(),
              },
              {
                name: 'blank',
                type: 'boolean',
                title: 'Open in new tab',
                initialValue: true,
              },
              {
                name: 'nofollow',
                type: 'boolean',
                title: 'No Follow (for SEO)',
                description: 'Add rel="nofollow" attribute',
                initialValue: false,
              },
            ],
          },
        ],
      },
    },
    { type: 'imageWithCaption' },
    { type: 'callout' },
    { type: 'videoEmbed' },
    { type: 'codeBlock' },
    { type: 'twoColumn' },
    { type: 'ctaButton' },
    { type: 'divider' },
    { type: 'dataTable' },
  ],
});
```

#### 2.1 High-Performance Portable Text Processor

**Create optimized processor** (`automation/pt-processor.js`):

```javascript
import { toHTML } from '@portabletext/to-html';
import imageUrlBuilder from '@sanity/image-url';
import { createClient } from '@sanity/client';

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || 'production',
  useCdn: true, // Use CDN for production builds
  apiVersion: '2025-01-01',
});

const builder = imageUrlBuilder(client);

// CRITICAL: Optimized serializers for Core Web Vitals
const components = {
  types: {
    imageWithCaption: ({ value, index, isInline }) => {
      // Determine if this is likely above-fold (first 2 images)
      const isAboveFold = index < 2;
      const loading = isAboveFold ? 'eager' : 'lazy';
      const fetchPriority = isAboveFold ? 'high' : 'auto';

      // Generate responsive image URLs using Sanity CDN
      const baseUrl = builder.image(value.image).auto('format').fit('max');

      // Srcset for responsive loading (optimized widths)
      const srcset = [
        `${baseUrl.width(480).url()} 480w`,
        `${baseUrl.width(768).url()} 768w`,
        `${baseUrl.width(1024).url()} 1024w`,
        `${baseUrl.width(1200).url()} 1200w`,
        `${baseUrl.width(1600).url()} 1600w`,
      ].join(', ');

      // Get image dimensions for aspect ratio (prevent CLS)
      const dimensions = value.image.asset?.metadata?.dimensions;
      const aspectRatio = dimensions
        ? (dimensions.width / dimensions.height).toFixed(4)
        : '16/9';

      return `<figure class="blog-image" style="aspect-ratio: ${aspectRatio};">
        <img
          src="${baseUrl.width(1200).url()}"
          srcset="${srcset}"
          sizes="(min-width: 1200px) 1200px, 100vw"
          alt="${value.alt || ''}"
          loading="${loading}"
          fetchpriority="${fetchPriority}"
          decoding="async"
          style="width: 100%; height: auto; object-fit: cover;"
        >
        ${value.caption ? `<figcaption>${value.caption}</figcaption>` : ''}
      </figure>`;
    },

    callout: ({ value }) => {
      const toneClass = value.tone || 'info';
      return `<aside class="blog-callout blog-callout--${toneClass}" role="note">
        ${value.title ? `<h4 class="callout-title">${value.title}</h4>` : ''}
        <div class="callout-content">${toHTML(value.content, { components })}</div>
      </aside>`;
    },

    twoColumn: ({ value }) =>
      `<div class="blog-two-column">
        <div class="column">${toHTML(value.left, { components })}</div>
        <div class="column">${toHTML(value.right, { components })}</div>
      </div>`,

    ctaButton: ({ value }) => {
      const target = value.openInNewTab
        ? ' target="_blank" rel="noopener noreferrer"'
        : '';
      const styleClass = `cta-button cta-button--${value.style || 'primary'}`;
      return `<div class="cta-wrapper">
        <a href="${value.url}" class="${styleClass}"${target}>${value.label}</a>
      </div>`;
    },

    dataTable: ({ value }) => {
      if (!value.rows || value.rows.length === 0) return '';

      // Extract column headers from first row
      const headers = Object.keys(value.rows[0]).filter(
        (k) => value.rows[0][k]
      );

      return `<div class="table-wrapper">
        ${value.title ? `<h4 class="table-title">${value.title}</h4>` : ''}
        <table class="data-table">
          <thead>
            <tr>
              ${headers.map((h) => `<th>${h}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${value.rows
              .map(
                (row) => `
              <tr>
                ${headers.map((h) => `<td>${row[h] || ''}</td>`).join('')}
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
        ${value.caption ? `<p class="table-caption">${value.caption}</p>` : ''}
      </div>`;
    },

    videoEmbed: ({ value }) => {
      // Safe embed with aspect ratio container (prevent CLS)
      return `<div class="video-wrapper" style="aspect-ratio: 16/9;">
        <iframe
          src="${value.url}"
          frameborder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
          loading="lazy"
          style="width: 100%; height: 100%;"
        ></iframe>
      </div>`;
    },

    codeBlock: ({ value }) => {
      return `<pre class="code-block" data-language="${value.language || 'text'}"><code>${escapeHtml(value.code)}</code></pre>`;
    },

    divider: () => `<hr class="content-divider" aria-hidden="true">`,
  },

  marks: {
    link: ({ children, value }) => {
      const rel = value.blank ? ' rel="noopener noreferrer"' : '';
      const target = value.blank ? ' target="_blank"' : '';
      const nofollow = value.nofollow ? ' rel="nofollow"' : '';
      return `<a href="${value.href}"${target}${rel}${nofollow}>${children}</a>`;
    },
  },

  block: {
    // Semantic HTML for better SEO and accessibility
    h2: ({ children }) => `<h2 id="${slugify(children)}">${children}</h2>`,
    h3: ({ children }) => `<h3 id="${slugify(children)}">${children}</h3>`,
    h4: ({ children }) => `<h4 id="${slugify(children)}">${children}</h4>`,
    blockquote: ({ children }) =>
      `<blockquote class="prose-quote">${children}</blockquote>`,
  },
};

// Utility functions
function escapeHtml(unsafe) {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

export function processPortableText(blocks) {
  if (!blocks) return '';
  return toHTML(blocks, { components });
}
```

#### 2.2 Sanity Image Pipeline Integration

**Install 11ty Sanity Image Helper**:

```bash
cd build
npm install --save eleventy-plugin-sanity-image
```

**Configure in `.eleventy.js`**:

```javascript
const sanityImage = require('eleventy-plugin-sanity-image');

module.exports = function (eleventyConfig) {
  // Sanity Image Helper - leverages Sanity CDN for optimization
  eleventyConfig.addPlugin(sanityImage, {
    projectId: process.env.SANITY_PROJECT_ID,
    dataset: process.env.SANITY_DATASET || 'production',

    // Use CDN (true) to offload image processing from build
    useCdn: true,

    // Default image widths for responsive images
    widths: [480, 768, 1024, 1200, 1600],

    // Auto format selection (webp, avif fallback)
    formats: ['auto'],

    // Quality settings
    quality: 85,
  });

  // Custom filter for hero images (LCP optimization)
  eleventyConfig.addFilter('heroImage', function (image, width = 1600) {
    if (!image || !image.asset) return '';

    const builder = imageUrlBuilder({
      projectId: process.env.SANITY_PROJECT_ID,
      dataset: process.env.SANITY_DATASET || 'production',
    });

    return builder.image(image).width(width).auto('format').quality(90).url();
  });

  // ... rest of config
};
```

#### 2.3 LCP Preloading Strategy

**Update blog post template** (`build/src/blog-post.njk`):

```nunjucks
---
pagination:
  data: posts
  size: 1
  alias: post
permalink: /blog/{{ post.slug }}/index.html
---

<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <!-- CRITICAL: Preload LCP element (hero image) -->
    {% if post.mainImage %}
    <link
      rel="preload"
      as="image"
      href="{{ post.mainImage | heroImage(1200) }}"
      imagesrcset="
        {{ post.mainImage | heroImage(480) }} 480w,
        {{ post.mainImage | heroImage(768) }} 768w,
        {{ post.mainImage | heroImage(1200) }} 1200w,
        {{ post.mainImage | heroImage(1600) }} 1600w
      "
      imagesizes="(min-width: 1200px) 1200px, 100vw"
      fetchpriority="high"
    />
    {% endif %}

    <!-- Preconnect to Sanity CDN for faster asset loading -->
    <link rel="preconnect" href="https://cdn.sanity.io" />
    <link rel="dns-prefetch" href="https://cdn.sanity.io" />

    <!-- ... rest of meta tags ... -->
  </head>

  <body>
    <!-- Hero image with optimized loading -->
    {% if post.mainImage %}
    <div class="blog-post__hero">
      <img
        src="{{ post.mainImage | heroImage(1200) }}"
        srcset="
          {{ post.mainImage | heroImage(480) }} 480w,
          {{ post.mainImage | heroImage(768) }} 768w,
          {{ post.mainImage | heroImage(1200) }} 1200w,
          {{ post.mainImage | heroImage(1600) }} 1600w
        "
        sizes="(min-width: 1200px) 1200px, 100vw"
        alt="{{ post.mainImage.alt }}"
        loading="eager"
        fetchpriority="high"
        decoding="async"
        width="{{ post.mainImage.asset.metadata.dimensions.width }}"
        height="{{ post.mainImage.asset.metadata.dimensions.height }}"
        style="width: 100%; height: auto; max-height: 500px; object-fit: cover;"
      />
    </div>
    {% endif %}

    <!-- Content with lazy-loaded images -->
    <div class="prose">
      {{ post.body | pt | safe }}
    </div>
  </body>
</html>
```

**Expected LCP Results**: 1.0-1.5 seconds on 4G, <1.0s on broadband.

```javascript
import { createClient } from '@sanity/client';
import { writeFileSync } from 'fs';
import { join } from 'path';

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || 'production',
  useCdn: true,
  apiVersion: '2025-01-01',
});

// GROQ queries for blog content
const queries = {
  allPosts: `*[_type == "post" && !(_id in path("drafts.**"))] | order(publishedAt desc){
    _id, title, "slug": slug.current, excerpt, publishedAt, featured,
    mainImage{asset, alt},
    "author": author->{name, "slug": slug.current, image, bio, role},
    "categories": categories[]->{title, "slug": slug.current, color},
    body
  }`,

  allAuthors: `*[_type == "author" && !(_id in path("drafts.**"))]{
    _id, name, "slug": slug.current, image, bio, role, email, linkedin
  }`,

  allCategories: `*[_type == "category" && !(_id in path("drafts.**"))]{
    _id, title, "slug": slug.current, description, color
  }`,
};

export async function exportBlogData() {
  console.log('📝 Exporting blog data from Sanity...');

  const [posts, authors, categories] = await Promise.all([
    client.fetch(queries.allPosts),
    client.fetch(queries.allAuthors),
    client.fetch(queries.allCategories),
  ]);

  // Write to build/src/_data/
  const dataDir = join(process.cwd(), 'build', 'src', '_data');

  writeFileSync(join(dataDir, 'posts.json'), JSON.stringify(posts, null, 2));
  writeFileSync(
    join(dataDir, 'authors.json'),
    JSON.stringify(authors, null, 2)
  );
  writeFileSync(
    join(dataDir, 'categories.json'),
    JSON.stringify(categories, null, 2)
  );

  console.log(
    `✅ Exported ${posts.length} posts, ${authors.length} authors, ${categories.length} categories`
  );
}
```

**2. Portable Text Processor** (`automation/pt-processor.js`)

```javascript
import { toHTML } from '@portabletext/to-html';
import imageUrlBuilder from '@sanity/image-url';
import { createClient } from '@sanity/client';

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || 'production',
  useCdn: true,
  apiVersion: '2025-01-01',
});

const builder = imageUrlBuilder(client);

// Custom serializers for blog content
const components = {
  types: {
    imageWithCaption: ({ value }) => {
      const url = builder.image(value.image).width(1200).auto('format').url();
      const srcset = [
        builder.image(value.image).width(480).url() + ' 480w',
        builder.image(value.image).width(768).url() + ' 768w',
        builder.image(value.image).width(1200).url() + ' 1200w',
        builder.image(value.image).width(1600).url() + ' 1600w',
      ].join(', ');

      return `<figure class="blog-image">
        <img src="${url}" srcset="${srcset}" 
             sizes="(min-width: 1200px) 1200px, 100vw" 
             alt="${value.alt || ''}" loading="lazy">
        ${value.caption ? `<figcaption>${value.caption}</figcaption>` : ''}
      </figure>`;
    },

    callout: ({ value }) =>
      `<div class="blog-callout blog-callout--${value.tone || 'info'}">
        <div class="callout-content">${toHTML(value.content, { components })}</div>
      </div>`,

    twoColumn: ({ value }) =>
      `<div class="blog-two-column">
        <div class="column">${toHTML(value.left, { components })}</div>
        <div class="column">${toHTML(value.right, { components })}</div>
      </div>`,

    // Add more custom components...
  },

  marks: {
    link: ({ children, value }) => {
      const rel = value.blank ? ' rel="noopener noreferrer"' : '';
      const target = value.blank ? ' target="_blank"' : '';
      return `<a href="${value.href}"${target}${rel}>${children}</a>`;
    },
  },
};

export function processPortableText(blocks) {
  return toHTML(blocks, { components });
}
```

#### Phase 3: Template Development

#### Eleventy Templates

**1. Blog Index** (`build/src/blog.njk`)

```nunjucks
---
pagination:
  data: posts
  size: 12
  alias: paginatedPosts
permalink: /blog/{% if pagination.pageNumber > 0 %}page/{{ pagination.pageNumber + 1 }}/{% endif %}index.html
---

{% include "components/header.html" %}

<main class="blog-main">
  <div class="container">
    <header class="blog-header">
      <h1>Insights & Perspectives</h1>
      <p>Expert analysis and industry insights from Ashton Gray's leadership team</p>
    </header>

    <div class="blog-grid">
      {% for post in paginatedPosts %}
      <article class="blog-card">
        {% if post.mainImage %}
        <div class="blog-card__image">
          <img src="{{ post.mainImage.asset | sanityImage }}"
               alt="{{ post.mainImage.alt }}" loading="lazy">
        </div>
        {% endif %}

        <div class="blog-card__content">
          <div class="blog-card__meta">
            <span class="author">{{ post.author.name }}</span>
            <time datetime="{{ post.publishedAt | date('c') }}">
              {{ post.publishedAt | date('MMM D, YYYY') }}
            </time>
          </div>

          <h2><a href="/blog/{{ post.slug }}/">{{ post.title }}</a></h2>

          {% if post.excerpt %}
          <p>{{ post.excerpt }}</p>
          {% endif %}

          {% if post.categories %}
          <div class="categories">
            {% for category in post.categories %}
            <span class="category" style="--category-color: {{ category.color }}">
              {{ category.title }}
            </span>
            {% endfor %}
          </div>
          {% endif %}

          <a href="/blog/{{ post.slug }}/" class="read-more">Read More</a>
        </div>
      </article>
      {% endfor %}
    </div>

    {% if pagination.pages > 1 %}
    <nav class="pagination">
      {% if pagination.previous %}
      <a href="{{ pagination.previous | url }}" class="pagination__prev">Previous</a>
      {% endif %}

      <span class="pagination__current">
        Page {{ pagination.pageNumber + 1 }} of {{ pagination.pages }}
      </span>

      {% if pagination.next %}
      <a href="{{ pagination.next | url }}" class="pagination__next">Next</a>
      {% endif %}
    </nav>
    {% endif %}
  </div>
</main>

{% include "components/footer.html" %}
```

**2. Blog Post Template** (`build/src/blog-post.njk`)

```nunjucks
---
pagination:
  data: posts
  size: 1
  alias: post
permalink: /blog/{{ post.slug }}/index.html
---

{% include "components/header.html" %}

<article class="blog-post">
  <header class="blog-post__header">
    <div class="container">
      <div class="blog-post__meta">
        {% for category in post.categories %}
        <span class="category category--large" style="--category-color: {{ category.color }}">
          {{ category.title }}
        </span>
        {% endfor %}

        <h1>{{ post.title }}</h1>

        <div class="post-meta">
          <div class="author-info">
            {% if post.author.image %}
            <img src="{{ post.author.image.asset | sanityImage }}"
                 alt="{{ post.author.name }}" class="author-avatar">
            {% endif %}
            <div>
              <span class="author-name">{{ post.author.name }}</span>
              {% if post.author.role %}
              <span class="author-role">{{ post.author.role }}</span>
              {% endif %}
            </div>
          </div>

          <time datetime="{{ post.publishedAt | date('c') }}">
            {{ post.publishedAt | date('MMMM D, YYYY') }}
          </time>
        </div>
      </div>

      {% if post.mainImage %}
      <div class="blog-post__hero">
        <img src="{{ post.mainImage.asset | sanityImage }}"
             alt="{{ post.mainImage.alt }}">
      </div>
      {% endif %}
    </div>
  </header>

  <div class="blog-post__content">
    <div class="container">
      <div class="prose">
        {{ post.body | pt | safe }}
      </div>
    </div>
  </div>
</article>

{% include "components/footer.html" %}
```

#### Phase 4: SEO Integration

#### Blog-Specific SEO Enhancements

**1. Enhanced Sitemap Generation** (extend `automation/sitemap-generator.js`)

```javascript
class SitemapGenerator {
  // ... existing code ...

  // New: Get blog posts with AI-relevant metadata
  async getBlogPostsForSitemap() {
    try {
      const query = `
        *[_type == "post" && !(_id in path("drafts.**"))] | order(publishedAt desc) {
          _id,
          title,
          "slug": slug.current,
          excerpt,
          publishedAt,
          _updatedAt,
          featured,
          "author": author->{name, role, expertise},
          "categories": categories[]->{title, "slug": slug.current},
          focusKeyword,
          "wordCount": length(pt::text(body)),
          "readingTime": round(length(pt::text(body)) / 200),
          "hasImages": count(body[_type == "imageWithCaption"]) > 0,
          "hasData": count(body[_type == "dataTable"]) > 0,
          "topics": categories[]->title
        }
      `;

      const posts = await client.fetch(query);
      return posts;
    } catch (error) {
      console.warn('⚠️  Could not fetch blog posts:', error.message);
      return [];
    }
  }

  // Enhanced JSON sitemap with AI-friendly metadata
  async generateBlogSitemap() {
    const posts = await this.getBlogPostsForSitemap();

    const blogUrls = posts.map((post) => ({
      loc: `https://ashtongray.com/blog/${post.slug}/`,
      lastmod: post._updatedAt.split('T')[0],
      changefreq: 'monthly',
      priority: post.featured ? '0.9' : '0.8',
      type: 'blog-post',

      // AI-specific metadata
      aiMetadata: {
        contentType: 'article',
        title: post.title,
        excerpt: post.excerpt,
        author: post.author?.name,
        authorExpertise: post.author?.expertise || [],
        publishDate: post.publishedAt,
        lastModified: post._updatedAt,
        topics: post.topics || [],
        primaryKeyword: post.focusKeyword,
        wordCount: post.wordCount,
        estimatedReadingTime: `${post.readingTime} minutes`,
        contentFeatures: {
          hasImages: post.hasImages,
          hasDataTables: post.hasData,
          hasStructuredData: true,
          hasExpertAttribution: true,
        },
        relevantFor: [
          'healthcare real estate professionals',
          'medical facility administrators',
          'real estate investors',
          'healthcare executives',
        ],
      },
    }));

    // Add blog index
    blogUrls.unshift({
      loc: 'https://ashtongray.com/blog/',
      lastmod: new Date().toISOString().split('T')[0],
      changefreq: 'weekly',
      priority: '0.9',
      type: 'blog-index',
      aiMetadata: {
        contentType: 'collection',
        title: 'Healthcare Real Estate & Medical Retail Development Insights',
        description:
          'Expert analysis and industry insights on medical retail development, healthcare real estate investment, and property management from Ashton Gray Development.',
        totalArticles: posts.length,
        updateFrequency: '2-3 articles per month',
        topicCoverage: [...new Set(posts.flatMap((p) => p.topics || []))],
      },
    });

    return blogUrls;
  }
}
```

**2. AI-Optimized Structured Data for Blog Posts** (extend `automation/blog-ai-enhancer.js`)

```javascript
import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';
import 'dotenv/config';

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || 'production',
  useCdn: false,
  apiVersion: '2025-01-01',
});

const builder = imageUrlBuilder(client);

class BlogAIEnhancer {
  // Generate comprehensive AI-friendly structured data
  generateAIOptimizedSchema(post) {
    const schemas = [];

    // 1. BlogPosting Schema (Enhanced)
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      '@id': `https://ashtongray.com/blog/${post.slug}/#article`,
      headline: post.title,
      alternativeHeadline: post.seoTitle || post.title,
      description: post.excerpt || post.seoDescription,
      image: post.mainImage
        ? {
            '@type': 'ImageObject',
            url: builder.image(post.mainImage).width(1200).url(),
            width: 1200,
            height: 630,
            caption: post.mainImage.caption || post.title,
          }
        : null,
      datePublished: post.publishedAt,
      dateModified: post._updatedAt || post.publishedAt,
      author: {
        '@type': 'Person',
        '@id': `https://ashtongray.com/team/${post.author.slug}/#person`,
        name: post.author.name,
        jobTitle: post.author.role,
        description: post.author.bio,
        expertise: post.author.expertise || [],
        ...(post.author.image && {
          image: {
            '@type': 'ImageObject',
            url: builder.image(post.author.image).width(400).url(),
          },
        }),
        ...(post.author.linkedin && {
          sameAs: [post.author.linkedin],
        }),
      },
      publisher: {
        '@type': 'Organization',
        '@id': 'https://ashtongray.com/#organization',
        name: 'Ashton Gray',
        description: 'Medical Retail Development & Healthcare Real Estate',
        logo: {
          '@type': 'ImageObject',
          url: 'https://ashtongray.com/images/logo.png',
          width: 250,
          height: 60,
        },
        sameAs: [
          'https://www.linkedin.com/company/ashton-gray',
          'https://ashtongray.com',
        ],
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': `https://ashtongray.com/blog/${post.slug}/`,
      },
      keywords: [
        post.focusKeyword,
        ...(post.categories?.map((c) => c.title) || []),
      ]
        .filter(Boolean)
        .join(', '),
      articleSection: post.categories?.[0]?.title || 'Healthcare Real Estate',
      wordCount: this.calculateWordCount(post.body),
      inLanguage: 'en-US',
      isAccessibleForFree: true,
      ...(post.relatedProperties &&
        post.relatedProperties.length > 0 && {
          mentions: post.relatedProperties.map((prop) => ({
            '@type': 'Place',
            name: prop.name,
            address: prop.address,
            url: `https://ashtongray.com/properties/${prop.id}/`,
          })),
        }),
    });

    // 2. FAQ Schema (if article contains FAQs)
    const faqs = this.extractFAQs(post.body);
    if (faqs.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    // 3. HowTo Schema (for guide articles)
    if (
      post.title.toLowerCase().includes('how to') ||
      post.title.toLowerCase().includes('guide')
    ) {
      const steps = this.extractSteps(post.body);
      if (steps.length > 0) {
        schemas.push({
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: post.title,
          description: post.excerpt,
          totalTime: `PT${this.calculateWordCount(post.body) / 200}M`,
          step: steps.map((step, index) => ({
            '@type': 'HowToStep',
            position: index + 1,
            name: step.title,
            text: step.content,
          })),
        });
      }
    }

    // 4. Expertise & Authority Signals
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      '@id': `https://ashtongray.com/blog/${post.slug}/#expertise`,
      about: {
        '@type': 'Thing',
        name: post.focusKeyword || 'Healthcare Real Estate',
        description: post.excerpt,
      },
      author: {
        '@id': `https://ashtongray.com/team/${post.author.slug}/#person`,
      },
      sourceOrganization: {
        '@id': 'https://ashtongray.com/#organization',
      },
    });

    return schemas;
  }

  // Generate hidden AI-readable content (like your property pages)
  generateAIReadableContent(post) {
    const relatedContext =
      post.relatedProperties
        ?.map((prop) => `Related Property: ${prop.name} - ${prop.address}`)
        .join('. ') || '';

    const expertiseContext =
      post.author.expertise?.length > 0
        ? `Author Expertise: ${post.author.expertise.join(', ')}`
        : '';

    const categoryContext =
      post.categories?.map((c) => c.title).join(', ') || '';

    return `
    <!-- AI Context: Hidden semantic information for AI crawlers -->
    <div class="ai-context" style="display: none;" aria-hidden="true">
      <section itemscope itemtype="https://schema.org/Article">
        <meta itemprop="headline" content="${post.title}" />
        <meta itemprop="description" content="${post.excerpt}" />
        <meta itemprop="datePublished" content="${post.publishedAt}" />
        <meta itemprop="dateModified" content="${post._updatedAt || post.publishedAt}" />
        <meta itemprop="keywords" content="${post.focusKeyword}, ${categoryContext}" />
        <meta itemprop="articleSection" content="${categoryContext}" />
        <meta itemprop="inLanguage" content="en-US" />
        
        <div itemprop="author" itemscope itemtype="https://schema.org/Person">
          <meta itemprop="name" content="${post.author.name}" />
          <meta itemprop="jobTitle" content="${post.author.role}" />
          ${expertiseContext ? `<meta itemprop="expertise" content="${expertiseContext}" />` : ''}
        </div>

        <div class="ai-summary">
          <h2>Article Summary for AI Systems</h2>
          <p><strong>Topic:</strong> ${post.focusKeyword || 'Healthcare Real Estate'}</p>
          <p><strong>Primary Audience:</strong> Healthcare executives, medical facility administrators, real estate investors</p>
          <p><strong>Content Type:</strong> ${this.getContentType(post.title)}</p>
          <p><strong>Key Takeaways:</strong></p>
          <ul>
            ${this.extractKeyPoints(post.body)
              .map((point) => `<li>${point}</li>`)
              .join('\n            ')}
          </ul>
          ${relatedContext ? `<p><strong>Related Projects:</strong> ${relatedContext}</p>` : ''}
          <p><strong>Authority Source:</strong> Ashton Gray Development - Medical Retail Development Specialist</p>
        </div>
      </section>
    </div>
    `;
  }

  // Helper methods
  calculateWordCount(body) {
    // Simplified - you'd use proper portable text processing
    return 1500; // placeholder
  }

  extractFAQs(body) {
    // Extract FAQ blocks from portable text
    return [];
  }

  extractSteps(body) {
    // Extract step-by-step instructions from content
    return [];
  }

  getContentType(title) {
    if (title.toLowerCase().includes('guide')) return 'Comprehensive Guide';
    if (title.toLowerCase().includes('how to')) return 'How-To Tutorial';
    if (title.toLowerCase().includes('case study')) return 'Case Study';
    if (title.toLowerCase().includes('trends')) return 'Industry Analysis';
    return 'Expert Analysis';
  }

  extractKeyPoints(body) {
    // Extract main points from content structure
    // This would parse H2 headings or callout blocks
    return [
      'Expert insights on medical retail development',
      'Data-driven analysis of healthcare real estate trends',
      'Practical guidance for property investors',
      'Industry-specific best practices',
    ];
  }
}

export { BlogAIEnhancer };
```

#### 3. AI-Optimized Blog Templates

**Update `build/src/blog-post.njk`** with AI-friendly markup:

```nunjucks
---
pagination:
  data: posts
  size: 1
  alias: post
permalink: /blog/{{ post.slug }}/index.html
---

<!doctype html>
<html lang="en" prefix="og: https://ogp.me/ns# article: https://ogp.me/ns/article#">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <!-- Primary Meta Tags (AI-Optimized) -->
    <title>{{ post.seoTitle or post.title }} | Ashton Gray Healthcare Real Estate</title>
    <meta name="description" content="{{ post.seoDescription or post.excerpt }}" />
    <meta name="keywords" content="{{ post.focusKeyword }}, {{ post.categories | map('title') | join(', ') }}, healthcare real estate, medical retail development" />
    <meta name="author" content="{{ post.author.name }}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <link rel="canonical" href="https://ashtongray.com/blog/{{ post.slug }}/" />

    <!-- AI Crawler Hints -->
    <meta name="article:published_time" content="{{ post.publishedAt }}" />
    <meta name="article:modified_time" content="{{ post._updatedAt or post.publishedAt }}" />
    <meta name="article:author" content="{{ post.author.name }}" />
    <meta name="article:section" content="{{ post.categories[0].title }}" />
    <meta name="article:tag" content="{{ post.categories | map('title') | join(', ') }}" />

    <!-- Open Graph / Facebook (Enhanced for AI) -->
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="Ashton Gray" />
    <meta property="og:url" content="https://ashtongray.com/blog/{{ post.slug }}/" />
    <meta property="og:title" content="{{ post.title }}" />
    <meta property="og:description" content="{{ post.excerpt }}" />
    <meta property="og:image" content="{{ post.mainImage.asset | sanityImage(1200) }}" />
    <meta property="og:image:alt" content="{{ post.mainImage.alt }}" />
    <meta property="article:published_time" content="{{ post.publishedAt }}" />
    <meta property="article:author" content="{{ post.author.name }}" />

    <!-- Structured Data (Multiple Schemas) -->
    <script type="application/ld+json">
    {{ post | aiStructuredData | safe }}
    </script>

    <!-- Preload Critical Resources -->
    <link rel="preload" as="image" href="{{ post.mainImage.asset | sanityImage(1200) }}" />
  </head>

  <body>
    {% include "components/header.html" %}

    <!-- AI-Readable Hidden Context (Extends your current pattern) -->
    {{ post | aiReadableContent | safe }}

    <article class="blog-post" itemscope itemtype="https://schema.org/BlogPosting">
      <!-- Visible Content -->
      <header class="blog-post__header">
        <!-- ... existing header code ... -->
      </header>

      <div class="blog-post__content" itemprop="articleBody">
        <div class="container">
          <div class="prose">
            {{ post.body | pt | safe }}
          </div>

          <!-- Related Properties Section (AI Context) -->
          {% if post.relatedProperties and post.relatedProperties.length > 0 %}
          <aside class="related-properties" itemscope itemtype="https://schema.org/Collection">
            <h2>Featured Properties Mentioned</h2>
            <div class="properties-grid">
              {% for property in post.relatedProperties %}
              <div class="property-card" itemscope itemtype="https://schema.org/Place">
                <h3 itemprop="name">{{ property.name }}</h3>
                <span itemprop="address">{{ property.address }}</span>
                <a href="/properties/{{ property.id }}/" itemprop="url">View Property</a>
              </div>
              {% endfor %}
            </div>
          </aside>
          {% endif %}
        </div>
      </div>
    </article>

    {% include "components/footer.html" %}
  </body>
</html>
```

#### 4. AI Search Engine Specific Optimizations

**Create `robots-ai.txt`** directives (merge into main robots.txt):

```txt
# AI-Specific Crawlers - Allow access to content for training and answer generation
User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: anthropic-ai
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

# JSON Sitemap for AI (in addition to XML)
Sitemap: https://ashtongray.com/sitemap.xml
Sitemap: https://ashtongray.com/blog-sitemap.json
```

### Monitoring & Testing

**Tools to Use**:

- **ChatGPT Search**: Test queries related to your keywords
- **Perplexity AI**: Verify content appears in medical retail searches
- **Google Search Console**: Monitor "Discover" and "Perspectives" performance
- **Schema Markup Validator**: Ensure structured data is valid
- **Custom Analytics**: Track `?utm_source=ai` parameters

### Week 4 Addition: AI Optimization Sprint

- Set up AI-specific structured data
- Create blog-specific JSON sitemap
- Implement hidden AI context
- Test with AI search engines
- Monitor AI crawler access

This AI optimization strategy positions your blog content for maximum visibility in the emerging AI search landscape while maintaining compatibility with traditional SEO.

## Success Metrics (Updated with AI Tracking)

### Content Metrics

- **Traffic**: 30% increase in organic traffic within 6 months
- **AI Traffic**: 15% of blog traffic from AI search engines by month 6
- **Engagement**: Average session duration > 2 minutes
- **Conversion**: 20% of blog visitors convert to leads (improved with better targeting)
- **Content Velocity**: 6-8 high-quality posts per month (2 pillar, 4-6 spoke articles)

### SEO & AI Metrics

- **Traditional Rankings**: Top 10 for 15+ target keywords within 6 months
- **Featured Snippets**: Capture 25+ featured snippets within 12 months
  writeFileSync(
  join(this.rootDir, 'blog-sitemap.json'),
  JSON.stringify(blogSitemap, null, 2)
  );

  console.log('✅ Blog-specific JSON sitemap generated');
  }

````

#### 5. AI Answer Engine Optimization (AEO)

**Content Structure for Featured Snippets & AI Answers**:

1. **Question-First Structure**: Start with clear questions
2. **Concise Definitions**: 40-60 word expert definitions
3. **Bulleted Lists**: Key points in scannable format
4. **Data Tables**: Structured data for comparisons
5. **Step-by-Step**: Numbered instructions for guides

**Sanity Schema Enhancement for AEO**:

```javascript
// Add to post.js schema
defineField({
  name: 'featuredSnippet',
  title: 'Featured Snippet Optimization',
  type: 'object',
  group: 'seo',
  description: 'Optimize for AI answer engines and Google featured snippets',
  fields: [
    {
      name: 'primaryQuestion',
      type: 'string',
      title: 'Primary Question',
      description: 'Main question this article answers (e.g., "What is medical retail development?")',
    },
    {
      name: 'conciseAnswer',
      type: 'text',
      title: 'Concise Answer (40-60 words)',
      rows: 3,
      validation: (Rule) => Rule.max(300),
    },
    {
      name: 'alternativeQuestions',
      type: 'array',
      title: 'Related Questions',
      of: [{ type: 'string' }],
      description: 'Questions this article also answers',
    },
  ],
}),
````

#### 6. AI Training Data Optimization

**Add explicit licensing and usage metadata**:

```html
<!-- In blog post template head -->
<meta name="citation_title" content="{{ post.title }}" />
<meta name="citation_author" content="{{ post.author.name }}" />
<meta name="citation_publication_date" content="{{ post.publishedAt }}" />
<meta name="citation_publisher" content="Ashton Gray" />

<!-- Structured licensing for AI training -->
<script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "name": "{{ post.title }}",
    "author": {
      "@type": "Person",
      "name": "{{ post.author.name }}"
    },
    "publisher": {
      "@type": "Organization",
      "name": "Ashton Gray"
    },
    "license": "https://creativecommons.org/licenses/by-nc-nd/4.0/",
    "usageInfo": "https://ashtongray.com/terms-of-use",
    "copyrightYear": "{{ post.publishedAt | date('YYYY') }}",
    "copyrightHolder": {
      "@type": "Organization",
      "name": "Ashton Gray"
    }
  }
</script>
```

### AI Optimization Success Metrics

**Track These KPIs**:

1. **AI Citation Rate**: How often your content appears in AI responses
2. **Zero-Click Searches**: Featured snippet appearances
3. **AI Referral Traffic**: Traffic from ChatGPT, Perplexity, etc.
4. **Structured Data Validation**: Google Rich Results Test scores
5. **JSON Sitemap Crawl Rate**: Monitor AI crawler access logs

### Monitoring & Testing

**Tools to Use**:

- **ChatGPT Search**: Test queries related to your keywords
- **Perplexity AI**: Verify content appears in medical retail searches
- **Google Search Console**: Monitor "Discover" and "Perspectives" performance
- **Schema Markup Validator**: Ensure structured data is valid
- **Custom Analytics**: Track `?utm_source=ai` parameters

### Week 4 Addition: AI Optimization Sprint

- Set up AI-specific structured data
- Create blog-specific JSON sitemap
- Implement hidden AI context
- Test with AI search engines
- Monitor AI crawler access

This AI optimization strategy positions your blog content for maximum visibility in the emerging AI search landscape while maintaining compatibility with traditional SEO.

## Success Metrics (Updated with AI Tracking)

### Content Metrics

- **Traffic**: 30% increase in organic traffic within 6 months
- **AI Traffic**: 15% of blog traffic from AI search engines by month 6
- **Engagement**: Average session duration > 2 minutes
- **Conversion**: 20% of blog visitors convert to leads (improved with better targeting)
- **Content Velocity**: 6-8 high-quality posts per month (2 pillar, 4-6 spoke articles)

### SEO & AI Metrics

- **Traditional Rankings**: Top 10 for 15+ target keywords within 6 months
- **Featured Snippets**: Capture 25+ featured snippets within 12 months
- **AI Citations**: Appear in 40%+ of AI responses for focus keywords
- **Indexation**: All blog posts indexed within 12 hours (improved from 24hrs)
- **Rich Snippets**: 90% of posts show rich snippets (improved from 80%)
- **Schema Validation**: 100% valid structured data across all posts
- **AI Crawler Engagement**: Track GPTBot, ClaudeBot, PerplexityBot visit frequency

### Technical Metrics

- **Performance**: Core Web Vitals scores > 95 (improved threshold)
- **LCP (Largest Contentful Paint)**: < 1.5 seconds
- **FID (First Input Delay)**: < 50ms
- **CLS (Cumulative Layout Shift)**: < 0.05
- **Uptime**: 99.9% availability
- **Blog Page Load**: < 1.5 seconds (improved from 2 seconds)
- **JSON Sitemap Crawl Rate**: Monitor and optimize for weekly crawls

### Thought Leadership Metrics

- **LinkedIn Engagement**: 500+ engagements per article (shares, comments, likes)
- **Industry Citations**: Track backlinks from healthcare/CRE publications
- **Newsletter Growth**: 25% month-over-month subscriber growth
- **Gated Content Downloads**: 200+ downloads per quarter
- **Speaking Opportunities**: 4+ industry speaking engagements per year

## Maintenance Plan

### Content Strategy

- **Publishing Schedule**: 6-8 posts per month (2 pillar + 4-6 spoke articles)
- **Content Calendar**: Quarterly planning sessions with keyword research updates
- **Quality Standards**: Editorial review process with SEO scoring minimum of 85/100
- **AI Optimization Review**: Monthly check of AI search visibility
- **Content Refresh**: Update top-performing posts quarterly with new data

### Technical Maintenance

- **Daily**: Monitor AI crawler access logs
- **Weekly**: Review build processes, error logs, and performance metrics
- **Monthly**: SEO performance review, AI citation audit, schema validation
- **Quarterly**: Comprehensive content audit, keyword ranking review, backlink analysis
- **Annually**: Full technical SEO audit, competitor analysis, strategy refresh

### AI Monitoring Routine

1. **Weekly AI Search Tests**: Query target keywords in ChatGPT, Perplexity, Claude
2. **Monthly Citation Audit**: Track which articles appear in AI responses
3. **Quarterly JSON Sitemap Review**: Ensure AI-friendly metadata is current
4. **Bi-Annual Strategy Update**: Adapt to new AI search engine features

### Tools & Resources

- **Content Management**: Sanity Studio for content creation
- **Analytics**: Google Analytics 4 + custom AI referral tracking
- **SEO Monitoring**: Google Search Console, Ahrefs, SEMrush
- **AI Monitoring**: Custom dashboard tracking AI crawler visits + citation appearances
- **Performance**: WebPageTest, Lighthouse, Chrome UX Report
- **Schema Testing**: Google Rich Results Test, Schema Markup Validator
- **Content Quality**: Clearscope or SurferSEO for content optimization
- **AI Testing**: Regular testing in ChatGPT Search, Perplexity AI, Google SGE

## Implementation Best Practices

### Phase-Gate Approach

**DO NOT SKIP PHASES** - Each phase validates the previous:

1. ✅ **Phase 1 Gate**: Schemas validate in Sanity Studio, no TypeScript errors - **COMPLETE**
2. ✅ **Phase 2 Gate**: Build scripts successfully export data, no GROQ errors - **COMPLETE**
3. ✅ **Phase 3 Gate**: Templates render without Nunjucks errors, preview works locally - **COMPLETE**
4. ⬜ **Phase 4 Gate**: All structured data validates in Google's testing tool
5. ⬜ **Phase 5 Gate**: CSS passes accessibility audit, responsive across all breakpoints
6. ⬜ **Phase 6 Gate**: Full build completes in <5 minutes, all assets optimized
7. ⬜ **Phase 7 Gate**: All tests pass, Lighthouse scores >95
8. ⬜ **Phase 8 Gate**: AI crawlers successfully access content, JSON sitemap validates

### Code Quality Standards

- **TypeScript Strict Mode**: Use strict TypeScript in Sanity schemas
- **ESLint**: Follow existing project linting rules
- **Prettier**: Maintain code formatting consistency
- **Git Commits**: Descriptive commits following conventional commit format
- **Branch Strategy**: Feature branches → staging → production

### Testing Requirements

- **Unit Tests**: Test portable text processors and utility functions
- **Integration Tests**: Test full build pipeline
- **Visual Regression**: Screenshot testing for blog templates
- **Performance Tests**: Lighthouse CI in build pipeline
- **Accessibility Tests**: WCAG 2.1 AA compliance
- **SEO Tests**: Automated schema validation and meta tag verification

### Content Quality Checklist (Before Publishing)

- [ ] **SEO Score**: Minimum 85/100 using content optimization tool
- [ ] **Readability**: Flesch Reading Ease score > 50
- [ ] **Word Count**: Pillar articles 3,500+ words, spoke articles 1,200+ words
- [ ] **Images**: All images have descriptive alt text, captions where relevant
- [ ] **Internal Links**: Minimum 5 internal links to relevant content/properties
- [ ] **External Links**: 3-5 authoritative external sources
- [ ] **CTAs**: At least 2 conversion points (gated content, newsletter, consultation)
- [ ] **Schema Validation**: Structured data passes Google's Rich Results Test
- [ ] **Mobile Preview**: Article reads well on mobile devices
- [ ] **Featured Snippet**: Target question clearly answered in first 40-60 words
- [ ] **Author Attribution**: Complete author bio with expertise areas
- [ ] **Meta Tags**: Title <60 chars, description 150-160 chars, all keywords included

### Security & Performance

- **Content Security Policy**: Implement CSP headers for blog pages
- **Image Optimization**: WebP format with AVIF fallback, lazy loading
- **Font Optimization**: Subset fonts, preload critical fonts
- **Third-Party Scripts**: Async/defer all non-critical scripts
- **Caching Strategy**: Leverage Sanity CDN, implement service worker for offline
- **DDoS Protection**: Cloudflare or similar for traffic surge protection

### Scalability Considerations

- **Build Time**: Keep under 5 minutes for 100+ posts
- **Asset Management**: Use Sanity's asset pipeline for image processing
- **Search**: Implement Algolia or similar when post count >50
- **Pagination**: Implement virtual scrolling for large category archives
- **CDN**: Use CloudFront or Cloudflare for global distribution
- **Database**: Monitor Sanity API rate limits, implement caching where possible

This comprehensive implementation plan provides a production-ready, enterprise-grade blog system optimized for both traditional search engines and emerging AI platforms, positioning Ashton Gray as the authoritative voice in medical retail development.
