import React from 'react';

// Author icon
const AuthorIcon = () =>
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
        d: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0',
        key: 0,
      }),
      React.createElement('path', {
        d: 'M12 10m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
        key: 1,
      }),
      React.createElement('path', {
        d: 'M6.168 18.849a4 4 0 0 1 3.832 -2.849h4a4 4 0 0 1 3.834 2.855',
        key: 2,
      }),
    ]
  );

export default {
  name: 'author',
  title: 'Author',
  type: 'document',
  icon: AuthorIcon,
  fields: [
    {
      name: 'name',
      title: 'Full Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'name',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'image',
      title: 'Profile Image',
      type: 'image',
      options: {
        hotspot: true,
      },
      fields: [
        {
          name: 'alt',
          title: 'Alternative Text',
          type: 'string',
          description: 'Important for SEO and accessibility',
          validation: (Rule) => Rule.required(),
        },
      ],
    },
    {
      name: 'role',
      title: 'Role/Title',
      type: 'string',
      description: 'e.g., "CEO", "Director of Development", "Senior Broker"',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'bio',
      title: 'Biography',
      type: 'text',
      rows: 4,
      description: 'Short bio (2-3 sentences) for author byline',
      validation: (Rule) => Rule.required().max(300),
    },
    {
      name: 'bioLong',
      title: 'Extended Biography',
      type: 'array',
      of: [{ type: 'block' }],
      description: 'Full bio for author archive page',
    },
    {
      name: 'expertise',
      title: 'Areas of Expertise',
      type: 'array',
      of: [{ type: 'string' }],
      description:
        'List areas of expertise (e.g., "Medical Retail", "Healthcare Real Estate")',
    },
    {
      name: 'linkedin',
      title: 'LinkedIn URL',
      type: 'url',
      validation: (Rule) =>
        Rule.uri({
          scheme: ['http', 'https'],
        }),
    },
    {
      name: 'email',
      title: 'Email Address',
      type: 'string',
      validation: (Rule) => Rule.email(),
    },
    {
      name: 'featured',
      title: 'Featured Author',
      type: 'boolean',
      description: 'Show on team/about pages',
      initialValue: false,
    },
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'role',
      media: 'image',
    },
  },
};
