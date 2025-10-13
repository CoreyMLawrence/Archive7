import React from 'react';

// Blog post icon
const PostIcon = () =>
  React.createElement(
    'svg',
    {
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
        d: 'M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0',
        key: 0,
      }),
      React.createElement('path', {
        d: 'M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0',
        key: 1,
      }),
      React.createElement('path', { d: 'M3 6l0 13', key: 2 }),
      React.createElement('path', { d: 'M12 6l0 13', key: 3 }),
      React.createElement('path', { d: 'M21 6l0 13', key: 4 }),
    ]
  );

export default {
  name: 'post',
  title: 'Blog Post',
  type: 'document',
  icon: PostIcon,
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'seo', title: 'SEO' },
    { name: 'settings', title: 'Settings' },
  ],
  fields: [
    // Content Fields
    {
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'content',
      validation: (Rule) => Rule.required().max(100),
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'content',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'excerpt',
      title: 'Excerpt',
      type: 'text',
      rows: 3,
      group: 'content',
      description: 'Brief summary shown in post listings (150-200 characters)',
      validation: (Rule) => Rule.required().min(100).max(200),
    },
    {
      name: 'mainImage',
      title: 'Featured Image',
      type: 'image',
      group: 'content',
      options: {
        hotspot: true,
      },
      fields: [
        {
          name: 'alt',
          title: 'Alternative Text',
          type: 'string',
          validation: (Rule) => Rule.required(),
        },
        {
          name: 'caption',
          title: 'Caption',
          type: 'string',
        },
      ],
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'body',
      title: 'Body Content',
      type: 'array',
      group: 'content',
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
                        allowRelative: true,
                        scheme: ['http', 'https', 'mailto', 'tel'],
                      }),
                  },
                  {
                    name: 'blank',
                    type: 'boolean',
                    title: 'Open in new tab',
                    initialValue: false,
                  },
                ],
              },
              {
                name: 'internalLink',
                type: 'object',
                title: 'Internal Link',
                fields: [
                  {
                    name: 'reference',
                    type: 'reference',
                    title: 'Reference',
                    to: [{ type: 'post' }, { type: 'property' }],
                  },
                ],
              },
            ],
          },
        },
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            {
              name: 'alt',
              type: 'string',
              title: 'Alternative text',
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'caption',
              type: 'string',
              title: 'Caption',
            },
          ],
        },
        {
          type: 'object',
          name: 'codeBlock',
          title: 'Code Block',
          fields: [
            {
              name: 'code',
              title: 'Code',
              type: 'text',
              rows: 10,
            },
            {
              name: 'language',
              title: 'Language',
              type: 'string',
              options: {
                list: [
                  { title: 'JavaScript', value: 'javascript' },
                  { title: 'TypeScript', value: 'typescript' },
                  { title: 'HTML', value: 'html' },
                  { title: 'CSS', value: 'css' },
                  { title: 'Python', value: 'python' },
                  { title: 'Java', value: 'java' },
                  { title: 'SQL', value: 'sql' },
                  { title: 'JSON', value: 'json' },
                  { title: 'Bash', value: 'bash' },
                  { title: 'Plain Text', value: 'text' },
                ],
              },
            },
            {
              name: 'filename',
              title: 'Filename',
              type: 'string',
              description: 'Optional filename to display',
            },
          ],
        },
      ],
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'author',
      title: 'Author',
      type: 'reference',
      group: 'content',
      to: [{ type: 'author' }],
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'categories',
      title: 'Categories',
      type: 'array',
      group: 'content',
      of: [{ type: 'reference', to: { type: 'category' } }],
      validation: (Rule) => Rule.required().min(1).max(3),
    },
    {
      name: 'relatedPosts',
      title: 'Related Posts',
      type: 'array',
      group: 'content',
      description: 'Select 2-4 related posts to show at the end',
      of: [{ type: 'reference', to: { type: 'post' } }],
      validation: (Rule) => Rule.max(4),
    },

    // SEO Fields
    {
      name: 'seoTitle',
      title: 'SEO Title',
      type: 'string',
      group: 'seo',
      description:
        'Custom title for search engines (50-60 characters). Leave blank to use post title.',
      validation: (Rule) => Rule.max(60),
    },
    {
      name: 'seoDescription',
      title: 'SEO Meta Description',
      type: 'text',
      rows: 2,
      group: 'seo',
      description:
        'Custom description for search engines (150-160 characters). Leave blank to use excerpt.',
      validation: (Rule) => Rule.max(160),
    },
    {
      name: 'focusKeyword',
      title: 'Focus Keyword',
      type: 'string',
      group: 'seo',
      description: 'Primary keyword for this post (for SEO tracking)',
    },
    {
      name: 'featuredSnippet',
      title: 'Featured Snippet Target',
      type: 'text',
      rows: 3,
      group: 'seo',
      description:
        'Concise answer to a question (40-60 words) optimized for Google featured snippets',
      validation: (Rule) => Rule.max(300),
    },
    {
      name: 'canonicalUrl',
      title: 'Canonical URL',
      type: 'url',
      group: 'seo',
      description:
        'Only set if this content was originally published elsewhere',
    },
    {
      name: 'noIndex',
      title: 'No Index',
      type: 'boolean',
      group: 'seo',
      description: 'Prevent search engines from indexing this post',
      initialValue: false,
    },

    // Settings Fields
    {
      name: 'publishedAt',
      title: 'Published Date',
      type: 'datetime',
      group: 'settings',
      description: 'Set future date to schedule publication',
      validation: (Rule) => Rule.required(),
      initialValue: () => new Date().toISOString(),
    },
    {
      name: 'featured',
      title: 'Featured Post',
      type: 'boolean',
      group: 'settings',
      description: 'Show prominently on blog homepage',
      initialValue: false,
    },
    {
      name: 'pillarContent',
      title: 'Pillar Content',
      type: 'boolean',
      group: 'settings',
      description: 'Mark as comprehensive pillar/cornerstone content',
      initialValue: false,
    },
    {
      name: 'ctaType',
      title: 'Call-to-Action Type',
      type: 'string',
      group: 'settings',
      description: 'Primary CTA to show in this post',
      options: {
        list: [
          { title: 'Newsletter Signup', value: 'newsletter' },
          { title: 'Consultation Booking', value: 'consultation' },
          { title: 'Gated Content Download', value: 'download' },
          { title: 'Contact Form', value: 'contact' },
          { title: 'Property Alerts', value: 'alerts' },
          { title: 'None', value: 'none' },
        ],
      },
      initialValue: 'newsletter',
    },
    {
      name: 'ctaHeadline',
      title: 'CTA Headline',
      type: 'string',
      group: 'settings',
      description: 'Custom headline for the CTA (optional)',
    },
    {
      name: 'gatedContentUrl',
      title: 'Gated Content URL',
      type: 'url',
      group: 'settings',
      description: 'Link to downloadable resource (if CTA type is "download")',
      hidden: ({ parent }) => parent?.ctaType !== 'download',
    },
  ],
  orderings: [
    {
      title: 'Published Date, Newest',
      name: 'publishedDateDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
    {
      title: 'Published Date, Oldest',
      name: 'publishedDateAsc',
      by: [{ field: 'publishedAt', direction: 'asc' }],
    },
    {
      title: 'Title, A-Z',
      name: 'titleAsc',
      by: [{ field: 'title', direction: 'asc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      author: 'author.name',
      media: 'mainImage',
      published: 'publishedAt',
    },
    prepare({ title, author, media, published }) {
      const date = published
        ? new Date(published).toLocaleDateString()
        : 'Not published';
      return {
        title,
        subtitle: `${author || 'No author'} • ${date}`,
        media,
      };
    },
  },
};
