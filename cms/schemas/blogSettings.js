import React from 'react';

// Settings/cog icon
const SettingsIcon = () =>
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
        d: 'M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z',
        key: 0,
      }),
      React.createElement('path', {
        d: 'M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0',
        key: 1,
      }),
    ]
  );

export default {
  name: 'blogSettings',
  title: 'Blog Settings',
  type: 'document',
  icon: SettingsIcon,
  // Singleton pattern - only one document allowed
  __experimental_actions: ['update', 'publish'],
  fields: [
    {
      name: 'siteTitle',
      title: 'Blog Title',
      type: 'string',
      description: 'Main title for the blog section',
      initialValue: 'Ashton Gray Insights',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'siteDescription',
      title: 'Blog Description',
      type: 'text',
      rows: 3,
      description: 'Brief description of the blog (shown in blog header)',
      initialValue:
        'Expert insights on medical retail development, healthcare real estate investment, and industry trends.',
      validation: (Rule) => Rule.required().max(300),
    },
    {
      name: 'postsPerPage',
      title: 'Posts Per Page',
      type: 'number',
      description: 'Number of posts to show per page on blog index',
      initialValue: 12,
      validation: (Rule) => Rule.required().integer().min(6).max(24),
    },
    {
      name: 'showReadingTime',
      title: 'Show Reading Time',
      type: 'boolean',
      description: 'Display estimated reading time on posts',
      initialValue: true,
    },
    {
      name: 'showAuthorBio',
      title: 'Show Author Bio',
      type: 'boolean',
      description: 'Display author bio card on individual posts',
      initialValue: true,
    },
    {
      name: 'showRelatedPosts',
      title: 'Show Related Posts',
      type: 'boolean',
      description: 'Display related posts section at end of articles',
      initialValue: true,
    },
    {
      name: 'enableComments',
      title: 'Enable Comments',
      type: 'boolean',
      description:
        'Allow comments on blog posts (requires third-party integration)',
      initialValue: false,
    },
    {
      name: 'socialSharing',
      title: 'Social Sharing',
      type: 'object',
      fields: [
        {
          name: 'enabled',
          title: 'Enable Social Sharing',
          type: 'boolean',
          initialValue: true,
        },
        {
          name: 'platforms',
          title: 'Platforms',
          type: 'array',
          of: [{ type: 'string' }],
          options: {
            list: [
              { title: 'LinkedIn', value: 'linkedin' },
              { title: 'Twitter/X', value: 'twitter' },
              { title: 'Facebook', value: 'facebook' },
              { title: 'Email', value: 'email' },
            ],
          },
          initialValue: ['linkedin', 'twitter', 'email'],
        },
      ],
    },
    {
      name: 'newsletter',
      title: 'Newsletter Settings',
      type: 'object',
      fields: [
        {
          name: 'enabled',
          title: 'Enable Newsletter Signup',
          type: 'boolean',
          initialValue: true,
        },
        {
          name: 'headline',
          title: 'Newsletter Headline',
          type: 'string',
          initialValue: 'Get Healthcare Real Estate Insights',
        },
        {
          name: 'description',
          title: 'Newsletter Description',
          type: 'text',
          rows: 2,
          initialValue:
            'Subscribe to receive expert analysis, market trends, and development opportunities.',
        },
        {
          name: 'formAction',
          title: 'Form Action URL',
          type: 'url',
          description:
            'URL to submit newsletter signups (e.g., Mailchimp, ConvertKit)',
        },
      ],
    },
    {
      name: 'seo',
      title: 'Blog SEO Settings',
      type: 'object',
      fields: [
        {
          name: 'metaTitle',
          title: 'Meta Title Template',
          type: 'string',
          description: 'Default meta title format. Use {title} for post title',
          initialValue: '{title} | Ashton Gray Insights',
        },
        {
          name: 'metaDescription',
          title: 'Default Meta Description',
          type: 'text',
          rows: 2,
          description: 'Fallback meta description for blog pages',
          initialValue:
            'Expert insights on medical retail development and healthcare real estate from Ashton Gray.',
        },
        {
          name: 'ogImage',
          title: 'Default OG Image',
          type: 'image',
          description: 'Default social sharing image (1200x630px)',
          options: {
            hotspot: true,
          },
        },
        {
          name: 'twitterHandle',
          title: 'Twitter Handle',
          type: 'string',
          description: 'Twitter username (without @)',
          placeholder: 'AshtonGray',
        },
      ],
    },
    {
      name: 'analytics',
      title: 'Analytics Settings',
      type: 'object',
      fields: [
        {
          name: 'googleAnalyticsId',
          title: 'Google Analytics ID',
          type: 'string',
          description: 'GA4 Measurement ID (e.g., G-XXXXXXXXXX)',
        },
        {
          name: 'facebookPixelId',
          title: 'Facebook Pixel ID',
          type: 'string',
        },
        {
          name: 'linkedInInsightTag',
          title: 'LinkedIn Insight Tag',
          type: 'string',
        },
      ],
    },
    {
      name: 'featuredCategories',
      title: 'Featured Categories',
      type: 'array',
      description: 'Categories to highlight in blog navigation',
      of: [{ type: 'reference', to: { type: 'category' } }],
      validation: (Rule) => Rule.max(5),
    },
    {
      name: 'heroContent',
      title: 'Blog Hero Section',
      type: 'object',
      fields: [
        {
          name: 'enabled',
          title: 'Show Hero Section',
          type: 'boolean',
          initialValue: true,
        },
        {
          name: 'headline',
          title: 'Hero Headline',
          type: 'string',
          initialValue: 'Medical Retail Development Insights',
        },
        {
          name: 'subheadline',
          title: 'Hero Subheadline',
          type: 'text',
          rows: 2,
          initialValue:
            'Expert analysis, market trends, and success stories from the leaders in healthcare real estate development.',
        },
        {
          name: 'ctaText',
          title: 'CTA Button Text',
          type: 'string',
          initialValue: 'Subscribe to Our Newsletter',
        },
      ],
    },
  ],
  preview: {
    prepare() {
      return {
        title: 'Blog Settings',
        subtitle: 'Global blog configuration',
      };
    },
  },
};
