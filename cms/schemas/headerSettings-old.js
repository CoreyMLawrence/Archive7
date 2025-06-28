import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'headerSettings',
  title: 'Header & Navigation Settings',
  type: 'document',
  icon: () => '🧭',
  // Make this a singleton document
  __experimental_actions: [
    'update',
    'publish'
  ],
  __experimental_omnisearch_visibility: false,
  // Singleton configuration
  groups: [
    {
      name: 'desktop',
      title: '🖥️ Desktop',
      default: true
    },
    {
      name: 'mobile', 
      title: '📱 Mobile'
    }
  ],
  fields: [
    // Desktop Header Section
    defineField({
      name: 'desktopHeader',
      title: 'Desktop Header Configuration',
      type: 'object',
      description: 'Header configuration for desktop and tablet screens (1050px and above)',
      group: 'desktop',
      options: {
        collapsible: true,
        collapsed: false
      },
      fields: [
        {
          name: 'logo',
          title: 'Desktop Logo',
          type: 'object',
          fields: [
            {
              name: 'image',
              title: 'Logo Image',
              type: 'image',
              validation: rule => rule.required(),
              description: 'Logo displayed in the desktop header'
            },
            {
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              initialValue: 'Ashton Gray Logo - Medical Retail Development',
              validation: rule => rule.required()
            },
            {
              name: 'link',
              title: 'Logo Link URL',
              type: 'string',
              initialValue: './',
              description: 'Where clicking the logo should navigate to'
            }
          ]
        },
        {
          name: 'navigationLinks',
          title: 'Desktop Navigation Links',
          type: 'array',
          description: 'Navigation menu items for desktop header',
          of: [
            {
              type: 'object',
              name: 'navLink',
              title: 'Navigation Link',
              fields: [
                {
                  name: 'text',
                  title: 'Link Text',
                  type: 'string',
                  validation: rule => rule.required(),
                  description: 'Text displayed for this navigation link'
                },
                {
                  name: 'href',
                  title: 'Link URL',
                  type: 'string',
                  validation: rule => rule.required(),
                  description: 'URL or anchor link (e.g., #contact, #services)'
                },
                {
                  name: 'isCtaButton',
                  title: '🎯 This is the CTA Button',
                  type: 'boolean',
                  initialValue: false,
                  description: 'Check this to style this link as the main call-to-action button'
                }
              ],
              preview: {
                select: {
                  title: 'text',
                  subtitle: 'href',
                  isCta: 'isCtaButton'
                },
                prepare({title, subtitle, isCta}) {
                  return {
                    title: `${title}${isCta ? ' 🎯' : ''}`,
                    subtitle: subtitle || 'No URL set'
                  }
                }
              }
            }
          ],
          initialValue: [
            {text: 'OUR APPROACH', href: '#solution', isCtaButton: false},
            {text: 'OUR PARTNERS', href: '#partners', isCtaButton: false},
            {text: 'SERVICES', href: '#services', isCtaButton: false},
            {text: 'PROPERTIES', href: '#properties', isCtaButton: false},
            {text: 'CONTACT US', href: '#contact', isCtaButton: true}
          ]
        }
      ]
    }),

    // Mobile Menu Section
    defineField({
      name: 'mobileMenu',
      title: 'Mobile Menu Configuration',
      type: 'object',
      description: 'Menu configuration for mobile and small screens (under 1050px)',
      group: 'mobile',
      options: {
        collapsible: true,
        collapsed: false
      },
      fields: [
        {
          name: 'logo',
          title: 'Mobile Logo',
          type: 'object',
          fields: [
            {
              name: 'image',
              title: 'Logo Image',
              type: 'image',
              validation: rule => rule.required(),
              description: 'Logo displayed in the mobile menu bar'
            },
            {
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              initialValue: 'Ashton Gray Logo - Medical Retail Development',
              validation: rule => rule.required()
            }
          ]
        },
        {
          name: 'menuIcon',
          title: 'Menu Toggle Icon',
          type: 'object',
          fields: [
            {
              name: 'image',
              title: 'Menu Icon Image',
              type: 'image',
              validation: rule => rule.required(),
              description: 'Down arrow or hamburger icon to toggle mobile menu'
            },
            {
              name: 'alt',
              title: 'Alt Text',
              type: 'string',
              initialValue: 'Menu Toggle',
              validation: rule => rule.required()
            }
          ]
        },
        {
          name: 'ctaButton',
          title: '🎯 Mobile CTA Button',
          type: 'object',
          description: 'The main call-to-action button shown in mobile menu bar',
          fields: [
            {
              name: 'text',
              title: 'Button Text',
              type: 'string',
              initialValue: 'CONTACT',
              validation: rule => rule.required(),
              description: 'Text for the mobile CTA button (keep short)'
            },
            {
              name: 'href',
              title: 'Button URL',
              type: 'string',
              initialValue: '#contact',
              validation: rule => rule.required(),
              description: 'Where the CTA button should link to'
            }
          ]
        },
        {
          name: 'navigationLinks',
          title: 'Mobile Navigation Links',
          type: 'array',
          description: 'Navigation menu items shown when mobile menu is expanded',
          of: [
            {
              type: 'object',
              name: 'mobileNavLink',
              title: 'Mobile Navigation Link',
              fields: [
                {
                  name: 'text',
                  title: 'Link Text',
                  type: 'string',
                  validation: rule => rule.required(),
                  description: 'Text displayed for this navigation link'
                },
                {
                  name: 'href',
                  title: 'Link URL',
                  type: 'string',
                  validation: rule => rule.required(),
                  description: 'URL or anchor link (e.g., #contact, #services)'
                }
              ],
              preview: {
                select: {
                  title: 'text',
                  subtitle: 'href'
                },
                prepare({title, subtitle}) {
                  return {
                    title: title,
                    subtitle: subtitle || 'No URL set'
                  }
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
        }
      ]
    })
  ],

  preview: {
    prepare() {
      return {
        title: 'Header & Navigation Settings',
        subtitle: 'Website header configuration'
      }
    }
  }
})
