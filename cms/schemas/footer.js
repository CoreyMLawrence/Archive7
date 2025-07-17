import { defineField, defineType } from 'sanity';
import React, { forwardRef } from 'react';

const FooterIcon = forwardRef(function FooterIcon(props, ref) {
  return React.createElement(
    'svg',
    {
      ...props,
      ref,
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: '#4285f4',
      strokeWidth: 2.5,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    [
      React.createElement('path', {
        d: 'M4 14h16v5a1 1 0 0 1 -1 1h-14a1 1 0 0 1 -1 -1v-5z',
        key: 0,
      }),
      React.createElement('path', { d: 'M4 9v.01', key: 1 }),
      React.createElement('path', { d: 'M4 4v.01', key: 2 }),
      React.createElement('path', { d: 'M9 4v.01', key: 3 }),
      React.createElement('path', { d: 'M15 4v.01', key: 4 }),
      React.createElement('path', { d: 'M20 4v.01', key: 5 }),
      React.createElement('path', { d: 'M20 9v.01', key: 6 }),
    ]
  );
});

export { FooterIcon };

export default defineType({
  name: 'footer',
  title: 'Footer',
  type: 'document',
  icon: FooterIcon, // ← the sidebar icon
  options: { singleton: true },
  fields: [
    defineField({
      name: 'footerLogo',
      title: 'Footer Logo',
      type: 'image',
      options: { hotspot: true },
      validation: (rule) => rule.required(),
      description: 'Logo displayed in the footer',
    }),
    defineField({
      name: 'tagline',
      title: 'Footer Tagline',
      type: 'string',
      initialValue:
        'The #1 fastest growing medtail developer in the United States.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'quickLinks',
      title: 'Quick Links',
      type: 'array',
      initialValue: [
        { label: 'Our Approach', url: '/approach' },
        { label: 'Services', url: '/services' },
        { label: 'Properties', url: '/properties' },
        { label: 'Our Partners', url: '/partners' },
        { label: 'Contact Us', url: '/contact' },
      ],
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'label',
              title: 'Label',
              type: 'string',
              validation: (rule) => rule.required(),
            },
            {
              name: 'url',
              title: 'URL',
              type: 'string',
              validation: (rule) => rule.required(),
            },
          ],
          preview: {
            select: {
              title: 'label',
              subtitle: 'url',
            },
          },
        },
      ],
    }),
    defineField({
      name: 'services',
      title: 'Services',
      type: 'array',
      initialValue: [
        { label: 'Leasing', url: '/services/leasing' },
        { label: 'Development', url: '/services/development' },
        { label: 'Construction', url: '/services/construction' },
        { label: 'Site Selection', url: '/services/site-selection' },
        { label: 'Asset Management', url: '/services/asset-management' },
      ],
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'label',
              title: 'Label',
              type: 'string',
              validation: (rule) => rule.required(),
            },
            {
              name: 'url',
              title: 'URL',
              type: 'string',
              validation: (rule) => rule.required(),
            },
          ],
          preview: {
            select: {
              title: 'label',
              subtitle: 'url',
            },
          },
        },
      ],
    }),
    defineField({
      name: 'locations',
      title: 'Locations',
      type: 'array',
      initialValue: [
        { address: '600 N. Robinson Ave, Suite 1000\nOklahoma City, OK 73102' },
        { address: '3102 Maple Ave, Suite 260\nDallas, TX 75201' },
      ],
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'address',
              title: 'Address',
              type: 'text',
              validation: (rule) => rule.required(),
            },
          ],
          preview: {
            select: {
              title: 'address',
            },
            prepare(selection) {
              const { address } = selection;
              return {
                title: address?.split('\n')[0] || 'Address',
                subtitle: 'Location',
              };
            },
          },
        },
      ],
    }),
    defineField({
      name: 'phone',
      title: 'Phone Number',
      type: 'string',
      initialValue: '(405) 300-4003',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'socialLinks',
      title: 'Social Links',
      type: 'array',
      initialValue: [
        {
          platform: 'Facebook',
          icon: 'fab fa-facebook-f',
          url: 'https://www.facebook.com/Ashton-Gray-429080484298518/',
          ariaLabel: 'Facebook',
        },
        {
          platform: 'LinkedIn',
          icon: 'fab fa-linkedin-in',
          url: 'https://www.linkedin.com/company/ashton-gray/',
          ariaLabel: 'LinkedIn',
        },
        {
          platform: 'Instagram',
          icon: 'fab fa-instagram',
          url: 'https://www.instagram.com/ashtongray_ok/',
          ariaLabel: 'Instagram',
        },
        {
          platform: 'YouTube',
          icon: 'fab fa-youtube',
          url: 'https://www.youtube.com/channel/UCNumqX4QmpkaXIZd_ckT9Cw',
          ariaLabel: 'YouTube',
        },
      ],
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'platform',
              title: 'Platform Name',
              type: 'string',
              validation: (rule) => rule.required(),
            },
            {
              name: 'icon',
              title: 'Font Awesome Icon Class',
              type: 'string',
              description: 'Font Awesome class (e.g., "fab fa-facebook-f")',
              validation: (rule) => rule.required(),
            },
            {
              name: 'url',
              title: 'URL',
              type: 'string',
              validation: (rule) => rule.required(),
            },
            {
              name: 'ariaLabel',
              title: 'ARIA Label',
              type: 'string',
              validation: (rule) => rule.required(),
            },
          ],
          preview: {
            select: {
              title: 'platform',
              subtitle: 'url',
              description: 'icon',
            },
            prepare(selection) {
              const { title, subtitle, description } = selection;
              return {
                title: title,
                subtitle: subtitle,
                description: `Icon: ${description}`,
              };
            },
          },
        },
      ],
    }),
  ],

  preview: {
    prepare() {
      return {
        title: 'Footer',
        subtitle: 'Website footer configuration',
      };
    },
  },
});
