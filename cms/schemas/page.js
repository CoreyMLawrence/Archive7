import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  icon: () => '📄',
  fields: [
    defineField({
      name: 'title',
      title: 'Page Title',
      type: 'string',
      validation: rule => rule.required()
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: rule => rule.required()
    }),
    defineField({
      name: 'pageType',
      title: 'Page Type',
      type: 'string',
      options: {
        list: [
          {title: 'Homepage', value: 'homepage'},
          {title: 'About', value: 'about'},
          {title: 'Services', value: 'services'},
          {title: 'Contact', value: 'contact'},
          {title: 'Privacy Policy', value: 'privacy'},
          {title: 'Terms of Use', value: 'terms'},
          {title: 'Custom Page', value: 'custom'},
        ]
      },
      validation: rule => rule.required()
    }),
    defineField({
      name: 'metaTitle',
      title: 'Meta Title',
      type: 'string',
      description: 'Title for search engines (50-60 characters)'
    }),
    defineField({
      name: 'metaDescription',
      title: 'Meta Description',
      type: 'text',
      rows: 3,
      description: 'Description for search engines (150-160 characters)'
    }),
    defineField({
      name: 'heroSection',
      title: 'Hero Section',
      type: 'object',
      fields: [
        {name: 'headline', type: 'string', title: 'Main Headline'},
        {name: 'subheadline', type: 'text', title: 'Subheadline'},
        {name: 'ctaText', type: 'string', title: 'Call-to-Action Text'},
        {name: 'ctaLink', type: 'string', title: 'Call-to-Action Link'},
        {
          name: 'backgroundImage',
          type: 'image',
          title: 'Background Image',
          options: {hotspot: true},
          fields: [{name: 'alt', type: 'string', title: 'Alt Text'}]
        },
        {name: 'backgroundVideo', type: 'file', title: 'Background Video (optional)'},
      ]
    }),
    defineField({
      name: 'sections',
      title: 'Page Sections',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'textSection',
          title: 'Text Section',
          fields: [
            {name: 'heading', type: 'string', title: 'Section Heading'},
            {name: 'content', type: 'text', title: 'Content', rows: 6},
            {name: 'alignment', type: 'string', title: 'Text Alignment', 
             options: {list: ['left', 'center', 'right']}, initialValue: 'left'},
          ]
        },
        {
          type: 'object',
          name: 'imageSection',
          title: 'Image Section',
          fields: [
            {name: 'image', type: 'image', title: 'Image', options: {hotspot: true}},
            {name: 'caption', type: 'string', title: 'Caption'},
            {name: 'alt', type: 'string', title: 'Alt Text'},
          ]
        },
        {
          type: 'object',
          name: 'ctaSection',
          title: 'Call-to-Action Section',
          fields: [
            {name: 'heading', type: 'string', title: 'CTA Heading'},
            {name: 'description', type: 'text', title: 'Description'},
            {name: 'buttonText', type: 'string', title: 'Button Text'},
            {name: 'buttonLink', type: 'string', title: 'Button Link'},
            {name: 'backgroundColor', type: 'string', title: 'Background Color',
             options: {list: ['light', 'dark', 'brand']}},
          ]
        },
        {
          type: 'object',
          name: 'statsSection',
          title: 'Statistics Section',
          fields: [
            {name: 'heading', type: 'string', title: 'Section Heading'},
            {
              name: 'stats',
              type: 'array',
              title: 'Statistics',
              of: [{
                type: 'object',
                fields: [
                  {name: 'number', type: 'string', title: 'Number/Value'},
                  {name: 'label', type: 'string', title: 'Label'},
                  {name: 'description', type: 'string', title: 'Description'},
                ]
              }]
            }
          ]
        }
      ]
    }),
    defineField({
      name: 'seoKeywords',
      title: 'SEO Keywords',
      type: 'array',
      of: [{type: 'string'}],
      options: {layout: 'tags'}
    }),
    defineField({
      name: 'featured',
      title: 'Featured in Navigation',
      type: 'boolean',
      description: 'Show in main navigation menu',
      initialValue: false
    }),
    defineField({
      name: 'published',
      title: 'Published',
      type: 'boolean',
      description: 'Make this page live on the website',
      initialValue: false
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published at',
      type: 'datetime',
      initialValue: () => new Date().toISOString()
    }),
  ],
  
  preview: {
    select: {
      title: 'title',
      subtitle: 'pageType',
      published: 'published'
    },
    prepare(selection) {
      const {title, subtitle, published} = selection
      return {
        title,
        subtitle: `${subtitle} ${published ? '• Published' : '• Draft'}`,
      }
    }
  },
  
  orderings: [
    {
      title: 'Page Type',
      name: 'pageType',
      by: [
        {field: 'pageType', direction: 'asc'},
        {field: 'title', direction: 'asc'}
      ]
    },
    {
      title: 'Recently Updated',
      name: 'updatedDesc',
      by: [{field: '_updatedAt', direction: 'desc'}]
    }
  ]
})
