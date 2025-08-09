import React from 'react';

// Inline SVG icon (no JSX)
const PropertyIcon = () =>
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
        d: 'M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0',
        key: 0,
      }),
      React.createElement('path', {
        d: 'M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z',
        key: 1,
      }),
    ]
  );

export default {
  name: 'property',
  title: 'Properties',
  type: 'document',
  icon: PropertyIcon, // << Added icon here
  fields: [
    // Pin-only toggle FIRST
    {
      name: 'pinOnly',
      title: 'Pin Only',
      type: 'boolean',
      description:
        'If checked, this property will be shown only as a map pin and does not require full content.',
      initialValue: false,
    },
    // Then the rest of the fields
    {
      name: 'id',
      title: 'Property ID',
      type: 'string',
      description:
        'Unique identifier for the property (e.g., ag-avondale-haslet)',
      validation: (Rule) =>
        Rule.required()
          .regex(/^[a-z0-9-]+$/, {
            name: 'slug format',
            invert: false,
          })
          .error(
            'Property ID must be lowercase letters, numbers, and hyphens only'
          ),
    },
    {
      name: 'name',
      title: 'Property Name',
      type: 'string',
      description: 'Display name of the property',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'address',
      title: 'Address',
      type: 'string',
      description: 'Full address of the property',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'coordinates',
      title: 'Coordinates',
      type: 'object',
      fields: [
        {
          name: 'lat',
          title: 'Latitude',
          type: 'string',
          description: 'Latitude coordinate (as string for precision)',
          validation: (Rule) => Rule.required(),
        },
        {
          name: 'lng',
          title: 'Longitude',
          type: 'string',
          description: 'Longitude coordinate (as string for precision)',
          validation: (Rule) => Rule.required(),
        },
      ],
      validation: (Rule) => Rule.required(),
    },
    // Availability - hide and relax validation when pinOnly
    {
      name: 'availability',
      title: 'Availability',
      type: 'string',
      options: {
        list: [
          { title: 'Available', value: 'Available' },
          { title: 'Leased', value: 'Leased' },
          { title: 'Completed', value: 'Completed' },
        ],
      },
      hidden: ({ document }) => !!document?.pinOnly,
      validation: (Rule) =>
        Rule.custom((val, context) => {
          if (context?.document?.pinOnly) return true;
          return val ? true : 'Availability is required';
        }),
    },
    // Size - hide when pinOnly
    {
      name: 'size',
      title: 'Size',
      type: 'string',
      description: 'Total size of the property (e.g., 10,000 SF)',
      hidden: ({ document }) => !!document?.pinOnly,
      validation: (Rule) =>
        Rule.custom((size, context) => {
          if (context?.document?.pinOnly) return true;
          return size ? true : 'Size is required';
        }),
    },
    // Available Space - hide when pinOnly
    {
      name: 'available_space',
      title: 'Available Space',
      type: 'string',
      description: 'Available space range (e.g., 1,000-6,800 SF)',
      hidden: ({ document }) => !!document?.pinOnly,
      validation: (Rule) =>
        Rule.custom((val, context) => {
          if (context?.document?.pinOnly) return true;
          return val ? true : 'Available space is required';
        }),
    },
    // Co-tenants - hide when pinOnly
    {
      name: 'co_tenants',
      title: 'Co-tenants',
      type: 'string',
      description: 'Current co-tenants or "TBD" if none',
      hidden: ({ document }) => !!document?.pinOnly,
    },
    // Description - hide when pinOnly
    {
      name: 'description',
      title: 'Description',
      type: 'text',
      description: 'Detailed description of the property with bullet points',
      hidden: ({ document }) => !!document?.pinOnly,
      validation: (Rule) =>
        Rule.custom((desc, context) => {
          if (context?.document?.pinOnly) return true;
          return desc && String(desc).trim().length > 0
            ? true
            : 'Description is required';
        }),
    },
    // Property Media - hide when pinOnly
    {
      name: 'images',
      title: 'Property Media',
      type: 'array',
      of: [
        {
          type: 'image',
          options: {
            hotspot: true,
          },
        },
        {
          type: 'file',
          title: 'Video',
          options: {
            accept: 'video/mp4,video/webm,video/ogg,video/mov',
          },
        },
      ],
      description:
        'Array of property images and videos for carousel display (order matters - will be numbered sequentially)',
      hidden: ({ document }) => !!document?.pinOnly,
      validation: (Rule) =>
        Rule.custom((images, context) => {
          if (context?.document?.pinOnly) return true;
          return Array.isArray(images) && images.length > 0
            ? true
            : 'At least one media item is required';
        }),
    },
    // Brochure - hide when pinOnly
    {
      name: 'brochure',
      title: 'Property Brochure',
      type: 'file',
      description: 'PDF brochure for the property',
      options: {
        accept: '.pdf',
      },
      hidden: ({ document }) => !!document?.pinOnly,
    },
    // Assigned Broker - hide when pinOnly
    {
      name: 'broker',
      title: 'Assigned Broker',
      type: 'reference',
      to: [{ type: 'broker' }],
      description: 'Select the broker assigned to this property',
      hidden: ({ document }) => !!document?.pinOnly,
    },
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'address',
      description: 'availability',
    },
    prepare(selection) {
      const { title, subtitle, description } = selection;
      return {
        title,
        subtitle,
        description: `Status: ${description}`,
      };
    },
  },
  orderings: [
    {
      title: 'Name A-Z',
      name: 'nameAsc',
      by: [{ field: 'name', direction: 'asc' }],
    },
    {
      title: 'Name Z-A',
      name: 'nameDesc',
      by: [{ field: 'name', direction: 'desc' }],
    },
    {
      title: 'Availability',
      name: 'availability',
      by: [{ field: 'availability', direction: 'asc' }],
    },
  ],
};
