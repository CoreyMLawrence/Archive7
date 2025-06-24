import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  icon: () => '⚙️',
  fields: [
    defineField({
      name: 'title',
      title: 'Site Title',
      type: 'string',
      validation: rule => rule.required(),
      initialValue: 'Ashton Gray'
    }),
    defineField({
      name: 'description',
      title: 'Site Description',
      type: 'text',
      description: 'Default description for SEO',
      rows: 3
    }),
    defineField({
      name: 'url',
      title: 'Website URL',
      type: 'url',
      description: 'The main URL of your website'
    }),
    defineField({
      name: 'logo',
      title: 'Company Logo',
      type: 'object',
      fields: [
        {
          name: 'light',
          title: 'Light Version',
          type: 'image',
          description: 'Logo for light backgrounds'
        },
        {
          name: 'dark',
          title: 'Dark Version',
          type: 'image',
          description: 'Logo for dark backgrounds'
        },
        {
          name: 'favicon',
          title: 'Favicon',
          type: 'image',
          description: 'Small icon for browser tabs'
        }
      ]
    }),
    defineField({
      name: 'contact',
      title: 'Contact Information',
      type: 'object',
      fields: [
        {name: 'phone', type: 'string', title: 'Main Phone Number'},
        {name: 'email', type: 'email', title: 'Main Email Address'},
        {name: 'address', type: 'text', title: 'Business Address', rows: 3},
        {name: 'hours', type: 'string', title: 'Business Hours'},
      ]
    }),
    defineField({
      name: 'social',
      title: 'Social Media',
      type: 'object',
      fields: [
        {name: 'linkedin', type: 'url', title: 'LinkedIn'},
        {name: 'twitter', type: 'url', title: 'Twitter'},
        {name: 'instagram', type: 'url', title: 'Instagram'},
        {name: 'facebook', type: 'url', title: 'Facebook'},
        {name: 'youtube', type: 'url', title: 'YouTube'},
      ]
    }),
    defineField({
      name: 'navigation',
      title: 'Main Navigation',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {name: 'title', type: 'string', title: 'Menu Title'},
            {name: 'url', type: 'string', title: 'URL/Path'},
            {name: 'openInNewTab', type: 'boolean', title: 'Open in New Tab', initialValue: false},
            {name: 'order', type: 'number', title: 'Display Order'},
          ]
        }
      ]
    }),
    defineField({
      name: 'footer',
      title: 'Footer Settings',
      type: 'object',
      fields: [
        {name: 'copyrightText', type: 'string', title: 'Copyright Text'},
        {name: 'additionalText', type: 'text', title: 'Additional Footer Text', rows: 2},
        {
          name: 'quickLinks',
          title: 'Quick Links',
          type: 'array',
          of: [{
            type: 'object',
            fields: [
              {name: 'title', type: 'string', title: 'Link Title'},
              {name: 'url', type: 'string', title: 'URL/Path'},
            ]
          }]
        }
      ]
    }),
    defineField({
      name: 'seo',
      title: 'SEO Settings',
      type: 'object',
      fields: [
        {name: 'metaTitle', type: 'string', title: 'Default Meta Title'},
        {name: 'metaDescription', type: 'text', title: 'Default Meta Description', rows: 3},
        {name: 'keywords', type: 'array', of: [{type: 'string'}], title: 'Default Keywords'},
        {name: 'ogImage', type: 'image', title: 'Default Social Share Image'},
        {name: 'googleAnalytics', type: 'string', title: 'Google Analytics ID'},
        {name: 'googleTagManager', type: 'string', title: 'Google Tag Manager ID'},
      ]
    }),
    defineField({
      name: 'theme',
      title: 'Theme Settings',
      type: 'object',
      fields: [
        {
          name: 'primaryColor',
          title: 'Primary Brand Color',
          type: 'string',
          description: 'Hex color code (e.g., #353939)'
        },
        {
          name: 'secondaryColor',
          title: 'Secondary Color',
          type: 'string',
          description: 'Hex color code (e.g., #1B365D)'
        },
        {
          name: 'accentColor',
          title: 'Accent Color',
          type: 'string',
          description: 'Hex color code (e.g., #41B6E6)'
        },
        {
          name: 'darkMode',
          title: 'Enable Dark Mode',
          type: 'boolean',
          initialValue: true
        }
      ]
    }),
    defineField({
      name: 'integrations',
      title: 'Third-party Integrations',
      type: 'object',
      fields: [
        {name: 'mapboxToken', type: 'string', title: 'Mapbox Access Token'},
        {name: 'emailService', type: 'string', title: 'Email Service API Key'},
        {name: 'crmIntegration', type: 'string', title: 'CRM Integration URL'},
      ]
    }),
    defineField({
      name: 'maintenance',
      title: 'Maintenance Mode',
      type: 'object',
      fields: [
        {name: 'enabled', type: 'boolean', title: 'Enable Maintenance Mode', initialValue: false},
        {name: 'message', type: 'text', title: 'Maintenance Message', rows: 3},
        {name: 'estimatedReturn', type: 'datetime', title: 'Estimated Return Time'},
      ]
    }),
  ],
  
  preview: {
    prepare() {
      return {
        title: 'Site Settings',
        subtitle: 'Global website configuration'
      }
    }
  }
})
