import React from 'react';
import { defineField, defineType } from 'sanity';

const preLine = (text) =>
  React.createElement(
    'div',
    { style: { whiteSpace: 'pre-line', lineHeight: 1.45, margin: 0 } },
    text
  );

export default defineType({
  name: 'trackingScript',
  title: 'Tracking Scripts',
  type: 'document',
  fields: [
    defineField({
      name: 'scriptName',
      title: 'Script Name',
      type: 'string',
      description:
        'A descriptive name for this tracking script (e.g., Google Analytics, Facebook Pixel)',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'enabled',
      title: 'Enabled',
      type: 'boolean',
      initialValue: true,
      description:
        'Enable or disable this script. Disabled scripts will not be injected into the site.',
    }),
    defineField({
      name: 'location',
      title: 'Where should this script be placed?',
      type: 'string',
      options: {
        list: [
          {
            title: 'Before any visible content loads (Header)',
            value: 'header',
          },
          {
            title: 'After all page content is loaded (Footer)',
            value: 'footer',
          },
        ],
      },
      description:
        preLine(`Choose where this script should appear on your website:

• Before any visible content loads (Header):
The script will be added at the very top of your website, before any content is shown to visitors.

• After all page content is loaded (Footer):
The script will be added at the very bottom of your website, after everything else has loaded.`),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'scriptCode',
      title: 'Script Code',
      type: 'text',
      rows: 8,
      description:
        preLine(`Paste the full tracking script here, including the <script> and </script> tags.

⚠️  Caution: Injecting custom JavaScript can impact site performance, security, and stability.`),
      validation: (Rule) => Rule.required(),
    }),
  ],
});
