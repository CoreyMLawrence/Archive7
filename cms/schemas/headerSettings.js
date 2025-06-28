import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'headerSettings',
  title: 'Header & Navigation',
  type: 'document',
  icon: () => '📱',
  // Make this a singleton document
  __experimental_actions: [
    // Disable create/delete actions to enforce singleton
    'update',
    'publish'
  ],
  fields: [
    defineField({
      name: 'desktop',
      title: 'Desktop Header',
      type: 'object',
      fields: [
        defineField({
          name: 'logo',
          title: 'Desktop Logo',
          type: 'object',
          fields: [
            {
              name: 'image',
              title: 'Logo Image',
              type: 'image',
              validation: rule => rule.required()
            },
            {
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              initialValue: 'Ashton Gray Logo - Medical Retail Development'
            },
            {
              name: 'link',
              title: 'Logo Link',
              type: 'string',
              initialValue: './',
              description: 'Where the logo should link to'
            }
          ]
        }),
        defineField({
          name: 'navigation',
          title: 'Desktop Navigation',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                {
                  name: 'text',
                  title: 'Link Text',
                  type: 'string',
                  validation: rule => rule.required()
                },
                {
                  name: 'href',
                  title: 'Link URL',
                  type: 'string',
                  validation: rule => rule.required(),
                  description: 'Use # for anchor links (e.g., #contact)'
                }
              ],
              preview: {
                select: {
                  title: 'text',
                  subtitle: 'href'
                }
              }
            }
          ],
          initialValue: [
            {text: 'OUR APPROACH', href: '#solution'},
            {text: 'OUR PARTNERS', href: '#partners'},
            {text: 'SERVICES', href: '#services'},
            {text: 'PROPERTIES', href: '#properties'},
            {text: 'CONTACT US', href: '#contact'}
          ]
        })
      ]
    }),
    defineField({
      name: 'mobile',
      title: 'Mobile Menu',
      type: 'object',
      fields: [
        defineField({
          name: 'logo',
          title: 'Mobile Logo',
          type: 'object',
          fields: [
            {
              name: 'image',
              title: 'Logo Image',
              type: 'image',
              validation: rule => rule.required()
            },
            {
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              initialValue: 'Ashton Gray Logo - Medical Retail Development'
            }
          ]
        }),
        defineField({
          name: 'menuIcon',
          title: 'Menu Toggle Icon',
          type: 'object',
          fields: [
            {
              name: 'image',
              title: 'Icon Image',
              type: 'image',
              description: 'The hamburger/dropdown menu icon'
            },
            {
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              initialValue: 'Menu Icon'
            }
          ]
        }),
        defineField({
          name: 'contactButton',
          title: 'Contact Button',
          type: 'object',
          fields: [
            {
              name: 'text',
              title: 'Button Text',
              type: 'string',
              initialValue: 'CONTACT'
            },
            {
              name: 'href',
              title: 'Button Link',
              type: 'string',
              initialValue: '#contact'
            }
          ]
        }),
        defineField({
          name: 'navigation',
          title: 'Mobile Navigation',
          type: 'array',
          of: [
            {
              type: 'object',
              fields: [
                {
                  name: 'text',
                  title: 'Link Text',
                  type: 'string',
                  validation: rule => rule.required()
                },
                {
                  name: 'href',
                  title: 'Link URL',
                  type: 'string',
                  validation: rule => rule.required()
                }
              ],
              preview: {
                select: {
                  title: 'text',
                  subtitle: 'href'
                }
              }
            }
          ],
          initialValue: [
            {text: 'HOME', href: './'},
            {text: 'OUR APPROACH', href: '#solution'},
            {text: 'OUR PARTNERS', href: '#partners'},
            {text: 'SERVICES', href: '#services'},
            {text: 'PROPERTIES', href: '#properties'},
            {text: 'CONTACT US', href: '#contact'}
          ]
        })
      ]
    })
  ],
  preview: {
    prepare() {
      return {
        title: 'Header & Navigation Settings'
      }
    }
  }
})
