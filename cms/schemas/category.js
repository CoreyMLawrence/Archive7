import React from 'react';

// Category/Tag icon
const CategoryIcon = () =>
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
        d: 'M7.5 7.5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0',
        key: 0,
      }),
      React.createElement('path', {
        d: 'M3 6v5.172a2 2 0 0 0 .586 1.414l7.71 7.71a2.41 2.41 0 0 0 3.408 0l5.592 -5.592a2.41 2.41 0 0 0 0 -3.408l-7.71 -7.71a2 2 0 0 0 -1.414 -.586h-5.172a3 3 0 0 0 -3 3z',
        key: 1,
      }),
    ]
  );

export default {
  name: 'category',
  title: 'Category',
  type: 'document',
  icon: CategoryIcon,
  fields: [
    {
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      description: 'Short description shown on category archive pages',
      validation: (Rule) => Rule.max(300),
    },
    {
      name: 'color',
      title: 'Category Color',
      type: 'string',
      description: 'Color for category badges (hex code)',
      options: {
        list: [
          { title: 'Blue (Development)', value: '#2563eb' },
          { title: 'Green (Investment)', value: '#16a34a' },
          { title: 'Purple (Trends)', value: '#9333ea' },
          { title: 'Orange (Case Studies)', value: '#ea580c' },
          { title: 'Teal (Market Reports)', value: '#0d9488' },
          { title: 'Red (Leasing)', value: '#dc2626' },
        ],
      },
      initialValue: '#2563eb',
    },
    {
      name: 'seoTitle',
      title: 'SEO Title',
      type: 'string',
      description: 'Custom title for search engines (50-60 characters)',
      validation: (Rule) => Rule.max(60),
    },
    {
      name: 'seoDescription',
      title: 'SEO Meta Description',
      type: 'text',
      rows: 2,
      description: 'Custom description for search engines (150-160 characters)',
      validation: (Rule) => Rule.max(160),
    },
    {
      name: 'featured',
      title: 'Featured Category',
      type: 'boolean',
      description: 'Show in navigation or featured category sections',
      initialValue: false,
    },
    {
      name: 'order',
      title: 'Display Order',
      type: 'number',
      description: 'Order for category display (lower numbers first)',
      validation: (Rule) => Rule.integer().min(0),
      initialValue: 0,
    },
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'description',
    },
    prepare({ title, subtitle }) {
      return {
        title,
        subtitle: subtitle || 'No description',
      };
    },
  },
};
