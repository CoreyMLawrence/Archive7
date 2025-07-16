import React from 'react';

// Group icon (ID card style)
const BrokerIcon = () =>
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
        d: 'M3 4m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v10a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z',
        key: 0,
      }),
      React.createElement('path', {
        d: 'M9 10m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
        key: 1,
      }),
      React.createElement('path', { d: 'M15 8l2 0', key: 2 }),
      React.createElement('path', { d: 'M15 12l2 0', key: 3 }),
      React.createElement('path', { d: 'M7 16l10 0', key: 4 }),
    ]
  );

export default {
  name: 'broker',
  title: 'Brokers',
  type: 'document',
  icon: BrokerIcon, // <— This sets the icon for the Brokers group only
  fields: [
    {
      name: 'firstName',
      title: 'First Name',
      type: 'string',
      description: 'First name of the broker',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'lastName',
      title: 'Last Name',
      type: 'string',
      description: 'Last name of the broker',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'title',
      title: 'Job Title',
      type: 'string',
      description:
        'Professional title (e.g., Vice President, Real Estate Operations)',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'photo',
      title: 'Profile Photo',
      type: 'image',
      description: 'Broker profile photo (will be saved as webp)',
      options: {
        hotspot: true,
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'email',
      title: 'Email Address',
      type: 'string',
      description: 'Broker email address',
      validation: (Rule) => Rule.required().email(),
    },
    {
      name: 'phone',
      title: 'Phone Number',
      type: 'string',
      description: 'Broker phone number (e.g., 405-300-4003)',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'contact_info',
      title: 'Contact Message',
      type: 'text',
      description:
        'Custom message shown in broker section (e.g., "Ready to discuss this property? Contact Jenna directly.")',
      validation: (Rule) => Rule.required(),
    },
  ],
  preview: {
    select: {
      title: 'firstName',
      subtitle: 'title',
      media: 'photo',
    },
    prepare(selection) {
      const { title, subtitle, media } = selection;
      return {
        title,
        subtitle,
        media,
      };
    },
  },
  orderings: [
    {
      title: 'Name A-Z',
      name: 'nameAsc',
      by: [{ field: 'firstName', direction: 'asc' }],
    },
    {
      title: 'Name Z-A',
      name: 'nameDesc',
      by: [{ field: 'firstName', direction: 'desc' }],
    },
  ],
};
